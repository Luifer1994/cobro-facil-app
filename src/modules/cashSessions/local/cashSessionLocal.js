import { CommandError } from '@/sync/outbox'
import { readAllPayments } from '@/modules/payments/local'
import { readAllExpenses } from '@/modules/expenses/local'
import { readLoans } from '@/modules/loans/local'

/** Igual que EnsureCashOpenService::MESSAGE y SETTLER_MESSAGE del API (quien liquida se la abre él mismo). */
export const CASH_CLOSED_MESSAGE = 'No tienes la caja abierta en esta ruta: pide en la oficina que te la abran (puede ser con base en cero).'
export const CASH_CLOSED_SETTLER_MESSAGE = 'No tienes la caja abierta en esta ruta: ábrela en Liquidación (puede ser con base en cero).'

/** La caja abierta del cobrador en la ruta (baja con la sincronización), o null. */
export async function readOpenBox(db, userId, routeId) {
  const open = await db.cash_sessions.where('status').equals('open').toArray()
  return open.find((session) => (!userId || session.user_id === userId) && (!routeId || session.collection_route_id === routeId)) ?? null
}

/**
 * Sin caja abierta no se mueve plata: cobrar, prestar y gastar lo revisan antes de guardar (también sin señal). Vale para
 * todos (cobrador, supervisor o administrador). El servidor vuelve a revisarlo con la hora real.
 */
export async function assertCashOpen(db, session) {
  if (!(await readOpenBox(db, session.userId, session.routeId))) throw new CommandError(session.canSettle ? CASH_CLOSED_SETTLER_MESSAGE : CASH_CLOSED_MESSAGE)
}

const DELIVERED = ['active', 'paid', 'renewed']
const at = (iso) => (iso ? new Date(iso).getTime() : 0)

/**
 * "Mi caja" del cobrador desde la base del celular (sirve sin señal, con lo que aún no sube): desde que le abrieron la
 * caja, lo cobrado en efectivo y por cada otro medio, lo prestado en efectivo, los gastos y lo que debe entregar.
 * Misma cuenta que CashAccount::expected del API: base + recargas + cobrado en efectivo − prestado en efectivo − gastos.
 */
export async function readMyBox(db, { userId, routeId, today }) {
  const box = await readOpenBox(db, userId, routeId)
  if (!box) return null
  const since = at(box.opened_at)
  const mine = (row, field) => (!userId || !row[field] || row[field] === userId) && (!routeId || !row.collection_route_id || row.collection_route_id === routeId)
  const [payments, loans, expenses, methods] = await Promise.all([readAllPayments(db), readLoans(db, { today, overdueAfter: 3 }), readAllExpenses(db), db.payment_methods.toArray()])
  const methodById = new Map(methods.map((method) => [method.id, method]))

  const paid = payments.filter((p) => p.status === 'valid' && p._sync !== 'review' && mine(p, 'collected_by_id') && at(p.recorded_at) >= since)
  const lent = loans.filter((l) => DELIVERED.includes(l.status) && mine(l, 'created_by_id') && at(l.created_at) >= since)
  const spent = expenses.filter((e) => e.status === 'valid' && e._sync !== 'review' && mine(e, 'spent_by_id') && at(e.recorded_at) >= since)

  const isCash = (p) => (p.method?.is_system ?? methodById.get(p.payment_method_id)?.is_system) === true
  const cashPaid = paid.filter(isCash)
  const others = new Map()
  for (const p of paid.filter((row) => !isCash(row))) {
    const method = methodById.get(p.payment_method_id) ?? p.method ?? {}
    const row = others.get(p.payment_method_id) ?? { id: p.payment_method_id, name: method.name ?? 'Otro medio', logo_url: method.logo_url ?? null, amount: 0, count: 0 }
    row.amount += p.amount
    row.count += 1
    others.set(p.payment_method_id, row)
  }
  // Del gasto solo sale de la caja lo pagado en efectivo (los gastos sin medios guardados eran todo en efectivo).
  const expenseCash = (e) => (e.payments?.length ? e.payments.filter((part) => part.is_system).reduce((total, part) => total + part.amount, 0) : e.amount)
  const cashOf = (loan) => (loan.disbursements?.length
    ? loan.disbursements.filter((part) => part.is_system).reduce((sum, part) => sum + part.amount, 0)
    : loan.delivered_amount ?? 0)

  const sum = (rows, pick) => rows.reduce((total, row) => total + pick(row), 0)
  const totals = {
    base: box.base_amount ?? 0,
    top_ups: box.top_ups ?? 0,
    cash_collected: sum(cashPaid, (p) => p.amount),
    cash_payments: cashPaid.length,
    other_methods: [...others.values()].sort((a, b) => b.amount - a.amount),
    lent_cash: sum(lent, cashOf),
    loans: lent.length,
    expenses: sum(spent, expenseCash),
    expenses_other: sum(spent, (e) => e.amount - expenseCash(e)),
    expenses_count: spent.length,
  }
  const movements = [
    ...paid.map((p) => ({ id: `p-${p.id}`, kind: 'payment', at: p.recorded_at, amount: p.amount, cash: isCash(p), title: p.client?.name ?? 'Cobro', method: methodById.get(p.payment_method_id)?.name ?? p.method?.name ?? '', sync: p._sync ?? null })),
    ...lent.map((l) => ({ id: `l-${l.id}`, kind: 'loan', at: l.created_at, amount: cashOf(l), cash: true, title: l.client?.name ?? 'Crédito', method: l.code ?? '', sync: l._sync ?? null })),
    ...spent.map((e) => ({
      id: `e-${e.id}`, kind: 'expense', at: e.recorded_at, amount: e.amount, cash: expenseCash(e) === e.amount, title: e.category?.name ?? 'Gasto',
      method: [(e.payments ?? []).filter((part) => !part.is_system).map((part) => part.method).join(' + '), e.note].filter(Boolean).join(' · '), sync: e._sync ?? null,
    })),
  ].sort((a, b) => at(b.at) - at(a.at))

  return {
    box,
    totals,
    expected: totals.base + totals.top_ups + totals.cash_collected - totals.lent_cash - totals.expenses,
    otherTotal: sum(totals.other_methods, (m) => m.amount),
    movements,
  }
}
