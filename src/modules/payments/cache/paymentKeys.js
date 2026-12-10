import { createQueryKeys } from '@/lib/query'

// ['payments'] → list · detail · day · summary(fecha) · context(crédito) · byLoan(crédito).
export const paymentKeys = createQueryKeys('payments', (all) => ({
  day: () => [...all, 'day'],
  summary: (date) => [...all, 'summary', String(date ?? 'today')],
  context: (loanId) => [...all, 'context', String(loanId)],
  byLoan: (loanId) => [...all, 'loan', String(loanId)],
}))
