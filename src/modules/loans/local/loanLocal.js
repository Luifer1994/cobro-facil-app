import { COMMAND, openCommands } from '@/sync/outbox'
import { overlay, pendingOf, previewsFor } from '@/sync/projection'
import { applyAllocations, loanStatusOn } from '@/lib/loan'

/** La palabra del estado (las claves de loanStatus.js), igual que LoanResource. */
const STATE = { pending: 'por-aprobar', rejected: 'rechazado', renewed: 'renovado', paid: 'pagado' }

/**
 * Un crédito como lo pintan las pantallas, al día de `today`: las cuotas con los pagos que todavía no suben y el saldo,
 * atraso y "lo de hoy" recalculados (los del servidor envejecen de un día para otro).
 */
export function projectLoan(loan, pendingPayments, today, overdueAfter) {
  const installments = pendingPayments.reduce((rows, payment) => applyAllocations(rows, payment.allocations ?? []), loan.installments ?? [])
  const live = loanStatusOn(installments, today, overdueAfter)
  const status = loan.status === 'active' && installments.length && live.balance <= 0 ? 'paid' : loan.status
  return {
    ...loan,
    ...live,
    installments,
    status,
    state: STATE[status] ?? live.state,
    pending_payments: pendingPayments.length,
  }
}

const groupBy = (rows, key) => rows.reduce((map, row) => map.set(row[key], [...(map.get(row[key]) ?? []), row]), new Map())

/** Todos los créditos de la copia local (con los creados sin señal), proyectados a `today`. */
export async function readLoans(db, { today, overdueAfter }) {
  const [base, commands] = await Promise.all([db.loans.toArray(), openCommands(db)])
  const loans = overlay(base, previewsFor(commands, 'loans'))
  const payments = groupBy(previewsFor(pendingOf(commands, COMMAND.paymentCreate), 'payments'), 'loan_id')
  return loans.map((loan) => projectLoan(loan, payments.get(loan.id) ?? [], today, overdueAfter))
}

export async function readLoan(db, id, { today, overdueAfter }) {
  const [base, commands] = await Promise.all([db.loans.get(id), openCommands(db)])
  const [loan] = overlay(base ? [base] : [], previewsFor(commands, 'loans').filter((row) => row.id === id))
  if (!loan) return null
  const payments = previewsFor(pendingOf(commands, COMMAND.paymentCreate), 'payments').filter((payment) => payment.loan_id === id)
  return projectLoan(loan, payments, today, overdueAfter)
}
