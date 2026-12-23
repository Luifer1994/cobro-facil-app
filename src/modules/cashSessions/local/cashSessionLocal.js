import { CommandError } from '@/sync/outbox'
import { money } from '@/lib/format'
import { deliveredAt } from '@/lib/loan'
import { ACCOUNT_PARTS } from '@/modules/cashSessions/constants'
import { readAllPayments } from '@/modules/payments/local'
import { readAllExpenses } from '@/modules/expenses/local'
import { readLoans } from '@/modules/loans/local'

/** Igual que EnsureCashOpenService::MESSAGE y SETTLER_MESSAGE del API (quien liquida se la abre él mismo). */
export const CASH_CLOSED_MESSAGE = 'No tienes la caja abierta: pide en la oficina que te la abran (puede ser con base en cero).'
export const CASH_CLOSED_SETTLER_MESSAGE = 'No tienes la caja abierta: ábrela en Liquidación (puede ser con base en cero).'

/** La caja abierta del usuario (es suya, sirve en todas sus rutas; baja con la sincronización), o null. */
export async function readOpenBox(db, userId) {
  const open = await db.cash_sessions.where('status').equals('open').toArray()
  return open.find((session) => !userId || session.user_id === userId) ?? null
}

/**
 * Sin caja abierta no se mueve plata: cobrar, prestar y gastar lo revisan antes de guardar (también sin señal). Vale para
 * todos (cobrador, supervisor o administrador). El servidor vuelve a revisarlo con la hora real.
 */
export async function assertCashOpen(db, session) {
  if (!(await readOpenBox(db, session.userId))) throw new CommandError(session.canSettle ? CASH_CLOSED_SETTLER_MESSAGE : CASH_CLOSED_MESSAGE)
}

const DELIVERED = ['active', 'paid', 'renewed']
const at = (iso) => (iso ? new Date(iso).getTime() : 0)
const sum = (rows, pick) => rows.reduce((total, row) => total + pick(row), 0)

/**
 * "Mi caja" desde la base del celular (sirve sin señal, con lo que aún no sube), por cuenta: en sus manos están el
 * efectivo y sus cuentas personales (p. ej. su Nequi). En cada una: base + recargas + cobrado − prestado − gastado = lo que
 * debería tener. Lo cobrado en cuentas del negocio va aparte (llegó directo al negocio). Misma cuenta que
 * CashSessionRepository::totals del API. La caja es del usuario: cuenta lo de todas sus rutas.
 */
export async function readMyBox(db, { userId, today }) {
  const box = await readOpenBox(db, userId)
  if (!box) return null
  const since = at(box.opened_at)
  const mine = (row, field) => !userId || !row[field] || row[field] === userId
  const [payments, loans, expenses, methods] = await Promise.all([readAllPayments(db), readLoans(db, { today, overdueAfter: 3 }), readAllExpenses(db), db.payment_methods.toArray()])
  const methodById = new Map(methods.map((method) => [method.id, method]))
  const cash = methods.find((method) => method.is_system)
  const held = (methodId) => {
    const method = methodById.get(methodId)
    return !!method && (method.is_system || method.owner_id === userId)
  }

  const allPaid = payments.filter((p) => p.status === 'valid' && p._sync !== 'review' && mine(p, 'collected_by_id') && at(p.recorded_at) >= since)
  const allLent = loans.filter((l) => DELIVERED.includes(l.status) && mine(l, 'created_by_id') && at(deliveredAt(l)) >= since)
  const allSpent = expenses.filter((e) => e.status === 'valid' && e._sync !== 'review' && mine(e, 'spent_by_id') && at(e.recorded_at) >= since)

  // Con la cuenta del servidor de esta caja (baja en cada sincronización: incluye todas sus rutas y otros celulares),
  // encima solo se suma lo que aún no sube. Sin ella (nunca sincronizó con la caja abierta), todo sale del celular.
  const snapshot = (await db.meta.get('my_box'))?.value
  const server = snapshot && snapshot.id === box.id ? snapshot.totals : null
  const onlyNew = (row) => !server || row._sync === 'pending'
  const paid = allPaid.filter(onlyNew)
  const lent = allLent.filter(onlyNew)
  const spent = allSpent.filter(onlyNew)

  // Las partes de cada movimiento por medio (los viejos sin partes: todo en efectivo).
  const loanParts = (loan) => (loan.disbursements?.length ? loan.disbursements : [{ payment_method_id: cash?.id, amount: loan.delivered_amount ?? 0 }])
  const expenseParts = (expense) => (expense.payments?.length ? expense.payments : [{ payment_method_id: cash?.id, amount: expense.amount }])

  // Cuentas: las de la caja (base y recargas por cuenta), el efectivo siempre y las suyas con movimiento.
  const accounts = new Map()
  const account = (methodId) => {
    if (!accounts.has(methodId)) {
      const method = methodById.get(methodId) ?? {}
      accounts.set(methodId, { payment_method_id: methodId, name: method.name ?? 'Cuenta', is_system: !!method.is_system, logo_url: method.logo_url ?? null, base: 0, top_ups: 0, collected: 0, lent: 0, expenses: 0 })
    }
    return accounts.get(methodId)
  }
  if (cash) account(cash.id)
  const others = new Map()
  let lentOther = 0
  let expensesOther = 0
  if (server) {
    for (const row of server.accounts ?? []) Object.assign(account(row.payment_method_id), { base: row.base, top_ups: row.top_ups, collected: row.collected, lent: row.lent, expenses: row.expenses })
    for (const row of server.other_methods ?? []) others.set(row.id, { ...row })
    lentOther = server.lent_other ?? 0
    expensesOther = server.expenses_other ?? 0
  } else {
    const boxAccounts = box.accounts?.length ? box.accounts : [{ payment_method_id: cash?.id, base_amount: box.base_amount ?? 0, top_ups: box.top_ups ?? 0 }]
    for (const row of boxAccounts) {
      if (!row.payment_method_id) continue
      const target = account(row.payment_method_id)
      target.base += row.base_amount ?? 0
      target.top_ups += row.top_ups ?? 0
    }
  }
  for (const p of paid) {
    if (held(p.payment_method_id)) {
      account(p.payment_method_id).collected += p.amount
      continue
    }
    const method = methodById.get(p.payment_method_id) ?? p.method ?? {}
    const row = others.get(p.payment_method_id) ?? { id: p.payment_method_id, name: method.name ?? 'Otro medio', logo_url: method.logo_url ?? null, amount: 0, count: 0 }
    row.amount += p.amount
    row.count += 1
    others.set(p.payment_method_id, row)
  }
  for (const loan of lent) for (const part of loanParts(loan)) held(part.payment_method_id) ? (account(part.payment_method_id).lent += part.amount) : (lentOther += part.amount)
  for (const expense of spent) for (const part of expenseParts(expense)) held(part.payment_method_id) ? (account(part.payment_method_id).expenses += part.amount) : (expensesOther += part.amount)

  const list = [...accounts.values()]
    .map((row) => ({ ...row, expected: row.base + row.top_ups + row.collected - row.lent - row.expenses }))
    .sort((a, b) => (b.is_system ? 1 : 0) - (a.is_system ? 1 : 0) || a.name.localeCompare(b.name))
  const totals = {
    accounts: list,
    base: sum(list, (row) => row.base),
    top_ups: sum(list, (row) => row.top_ups),
    cash_collected: sum(list, (row) => row.collected),
    cash_payments: (server?.cash_payments ?? 0) + paid.filter((p) => held(p.payment_method_id)).length,
    other_methods: [...others.values()].sort((a, b) => b.amount - a.amount),
    lent_cash: sum(list, (row) => row.lent),
    lent_other: lentOther,
    loans: (server?.loans ?? 0) + lent.length,
    expenses: sum(list, (row) => row.expenses),
    expenses_other: expensesOther,
    expenses_count: (server?.expenses_count ?? 0) + spent.length,
    // De dónde sale: del servidor (más lo que no ha subido) o solo del celular.
    source: server ? 'server' : 'device',
    as_of: server ? snapshot.as_of : null,
  }
  const methodLabel = (parts) => parts.map((part) => methodById.get(part.payment_method_id)?.name).filter(Boolean).join(' + ')
  const movements = [
    ...allPaid.map((p) => ({ id: `p-${p.id}`, kind: 'payment', at: p.recorded_at, amount: p.amount, cash: held(p.payment_method_id), title: p.client?.name ?? 'Cobro', method: methodById.get(p.payment_method_id)?.name ?? p.method?.name ?? '', sync: p._sync ?? null })),
    ...allLent.map((l) => ({ id: `l-${l.id}`, kind: 'loan', at: deliveredAt(l), amount: sum(loanParts(l), (part) => part.amount), cash: loanParts(l).every((part) => held(part.payment_method_id)), title: l.client?.name ?? 'Crédito', method: [l.code, methodLabel(loanParts(l))].filter(Boolean).join(' · '), sync: l._sync ?? null })),
    ...allSpent.map((e) => ({ id: `e-${e.id}`, kind: 'expense', at: e.recorded_at, amount: e.amount, cash: expenseParts(e).every((part) => held(part.payment_method_id)), title: e.category?.name ?? 'Gasto', method: [methodLabel(expenseParts(e)), e.note].filter(Boolean).join(' · '), sync: e._sync ?? null })),
  ].sort((a, b) => at(b.at) - at(a.at))

  return {
    box,
    totals,
    expected: sum(list, (row) => row.expected),
    otherTotal: sum(totals.other_methods, (m) => m.amount),
    movements,
  }
}

/**
 * Gastar o prestar sale de lo que tiene en sus manos: no puede sacar de una cuenta (efectivo o la suya) más de lo que hay
 * en ella. Si no alcanza, que le hagan una recarga a esa cuenta o que espere a cobrar. `parts`: [{ methodId, amount }].
 * Las cuentas del negocio (solo quien liquida) no se revisan aquí.
 */
export async function assertAccountsCover(db, session, parts, { today, action = 'gastar' } = {}) {
  const mine = await readMyBox(db, { userId: session.userId, today })
  if (!mine) return
  const balance = new Map(mine.totals.accounts.map((row) => [row.payment_method_id, row]))
  const methods = new Map((await db.payment_methods.toArray()).map((method) => [method.id, method]))
  const needed = new Map()
  for (const part of parts) needed.set(part.methodId, (needed.get(part.methodId) ?? 0) + (Number(part.amount) || 0))
  for (const [methodId, amount] of needed) {
    const method = methods.get(methodId)
    if (!method || !(method.is_system || method.owner_id === session.userId)) continue
    const has = Math.max(0, balance.get(methodId)?.expected ?? 0)
    if (amount > has) {
      const where = method.is_system ? 'efectivo' : method.name
      throw new CommandError(`En ${where} tienes ${money(has)}: no alcanza para ${action} ${money(amount)}. Pide una recarga a esa cuenta o espera a cobrar.`)
    }
  }
}

/**
 * Filas para CashAccountsList desde `totals.accounts` (API o la caja local): nombre, lo que debería tener y las partes
 * que no son cero (base, recargas, recibió, prestó, gastó).
 */
export function cashAccountRows(accounts = []) {
  return accounts.map((account) => ({
    id: account.payment_method_id,
    name: account.name,
    logo: account.logo_url ?? null,
    isCash: !!account.is_system,
    hint: account.is_system ? 'En su mano' : 'Su cuenta',
    expected: account.expected,
    expectedLabel: money(account.expected),
    negative: account.expected < 0,
    parts: ACCOUNT_PARTS.filter((part) => part.key === 'base' || account[part.key]).map((part) => ({ ...part, value: money(account[part.key] ?? 0) })),
  }))
}
