import { readPaymentDay } from '@/modules/payments/local'
import { readExpenseSummary } from '@/modules/expenses/local'
import { readLoans } from '@/modules/loans/local'
import { readSettings } from '@/modules/settings/local'
import { dateKey, deliveredAt } from '@/lib/loan'

/**
 * El día del cobrador (docs/design-system: hoy) desde la base del celular: lo cobrado contra lo que toca, cuánto prestó
 * y cuánto gastó hoy, y los más cercanos por cobrar. Funciona sin señal.
 */
export async function readCollectorDay(db, { today, here = null, userId = null, top = 5 }) {
  const settings = await readSettings(db)
  const [day, expenses, loans, boxes] = await Promise.all([
    readPaymentDay(db, { today, here }),
    readExpenseSummary(db, { from: today, to: today }),
    readLoans(db, { today, overdueAfter: settings.overdue_after }),
    db.cash_sessions.where('status').equals('open').toArray(),
  ])
  // La caja abierta del usuario (es suya, en todas sus rutas; la abre la oficina): con cuánto salió más las recargas.
  const box = boxes.find((session) => !userId || session.user_id === userId) ?? null
  const lent = loans.filter((loan) => loan.created_at && dateKey(new Date(deliveredAt(loan))) === today && (!userId || !loan.created_by_id || loan.created_by_id === userId)
    && ['active', 'paid', 'renewed'].includes(loan.status))
  return {
    summary: day.summary,
    base: box ? box.base_amount + (box.top_ups ?? 0) : null,
    lent: lent.reduce((sum, loan) => sum + (loan.delivered_amount ?? 0), 0),
    lentCount: lent.length,
    expenses: expenses.total,
    next: day.pending.slice(0, top),
    pendingCount: day.pending.length,
  }
}
