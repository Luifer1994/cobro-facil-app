import { apply, status } from '@/lib/loan/loan'

/**
 * El crédito con la forma del API (installments: { number, due_date, amount, paid }) sobre los cálculos de loan.js.
 * Es lo que permite pintar saldo, atraso y "lo de hoy" en el celular sin señal, igual que LoanCalculator::status y
 * App\Support\PaymentAllocator del servidor.
 */
const toRows = (installments = []) => installments.map((row) => ({ n: row.number, fecha: row.due_date, valor: row.amount, pagado: row.paid }))

/** Estado del crédito a una fecha: los mismos campos que LoanResource (balance, overdue, to_collect_today…). */
export function loanStatusOn(installments, today, overdueAfter = 3) {
  const result = status(toRows(installments), today, overdueAfter)
  return {
    balance: result.saldo,
    paid: result.pagado,
    overdue: result.vencido,
    overdue_count: result.vencidas,
    due_today: result.cuotaHoy,
    to_collect_today: result.aCobrarHoy,
    days_late: result.diasAtraso,
    state: result.estado,
    paid_installments: installments.filter((row) => row.paid >= row.amount).length,
  }
}

/** Cómo se reparte un pago en las cuotas: [{ number, amount, late }] en el orden en que se aplicó. */
export function allocatePayment(installments, amount, today, mode = 'next') {
  return apply(toRows(installments), amount, today, mode).detalle.map((part) => ({ number: part.n, amount: part.aplica, late: part.tipo === 'atrasada' }))
}

/** Las cuotas con un reparto ya aplicado (para proyectar un pago que todavía no sube). */
export function applyAllocations(installments, allocations) {
  const byNumber = new Map(allocations.map((part) => [part.number, part.amount]))
  return installments.map((row) => (byNumber.has(row.number) ? { ...row, paid: row.paid + byNumber.get(row.number) } : row))
}

/** La próxima cuota sin pagar completa: { due_date, owed } o null. */
export function nextInstallment(installments) {
  const next = [...installments].sort((a, b) => a.number - b.number).find((row) => row.paid < row.amount)
  return next ? { due_date: next.due_date, owed: next.amount - next.paid } : null
}

/** Cuándo se entregó: el día que se aprobó o, si no pidió aprobación, el día que se creó (Loan::DELIVERED_AT del API). */
export const deliveredAt = (loan) => loan.reviewed_at ?? loan.created_at
