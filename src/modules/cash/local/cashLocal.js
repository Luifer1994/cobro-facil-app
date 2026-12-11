import { readAllPayments } from '@/modules/payments/local'
import { readAllExpenses } from '@/modules/expenses/local'
import { readLoans } from '@/modules/loans/local'
import { readSettings } from '@/modules/settings/local'
import { dateKey } from '@/lib/loan'

const dayOf = (iso) => (iso ? dateKey(new Date(iso)) : null)
const mine = (ownerId, userId) => !userId || !ownerId || ownerId === userId

/**
 * Mi caja (docs/design-system: mi-caja) desde la base del celular: lo que el cobrador cobró en efectivo, lo que entregó
 * en efectivo en créditos y lo que gastó hoy → lo que debe tener en la mano. Lo cobrado por otros medios va aparte.
 * Incluye lo hecho sin señal; deja fuera lo que el servidor rechazó.
 */
export async function readCollectorCash(db, { today, userId }) {
  const settings = await readSettings(db)
  const [payments, expenses, loans] = await Promise.all([readAllPayments(db), readAllExpenses(db), readLoans(db, { today, overdueAfter: settings.overdue_after })])

  const paid = payments.filter((row) => row.status === 'valid' && row._sync !== 'review' && dayOf(row.recorded_at) === today && mine(row.collected_by_id, userId))
  const cash = paid.filter((row) => row.method?.is_system)
  const spent = expenses.filter((row) => row.status === 'valid' && row._sync !== 'review' && dayOf(row.recorded_at) === today && mine(row.spent_by_id, userId))
  const lent = loans.filter((row) => ['active', 'paid', 'renewed'].includes(row.status) && dayOf(row.created_at) === today && mine(row.created_by_id, userId))
  const cashOut = (loan) => (loan.disbursements ?? []).filter((part) => part.is_system).reduce((sum, part) => sum + part.amount, 0)

  const totals = {
    cashCollected: cash.reduce((sum, row) => sum + row.amount, 0),
    cashCount: cash.length,
    otherCollected: paid.filter((row) => !row.method?.is_system).reduce((sum, row) => sum + row.amount, 0),
    lentCash: lent.reduce((sum, loan) => sum + cashOut(loan), 0),
    lentCount: lent.filter((loan) => cashOut(loan) > 0).length,
    expenses: spent.reduce((sum, row) => sum + row.amount, 0),
  }
  totals.inHand = totals.cashCollected - totals.lentCash - totals.expenses

  const movements = [
    ...paid.map((row) => ({ id: row.id, kind: 'payment', at: row.recorded_at, title: row.client?.name ?? 'Pago', detail: row.method?.name ?? '', amount: row.amount, sign: 1, pending: row._sync === 'pending' })),
    ...lent.map((row) => ({ id: row.id, kind: 'loan', at: row.created_at, title: row.client?.name ?? 'Crédito', detail: `Crédito ${row.code ?? ''}`.trim(), amount: row.delivered_amount, sign: -1, pending: row._sync === 'pending' })),
    ...spent.map((row) => ({ id: row.id, kind: 'expense', at: row.recorded_at, title: row.category?.name ?? 'Gasto', detail: row.note ?? '', amount: row.amount, sign: -1, pending: row._sync === 'pending' })),
  ].sort((a, b) => String(b.at).localeCompare(String(a.at)))

  return { totals, movements }
}
