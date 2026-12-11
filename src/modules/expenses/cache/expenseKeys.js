import { createQueryKeys } from '@/lib/query'

// ['expenses'] → categorías del API (para administrarlas) · list(filtros) · summary(filtros).
export const expenseKeys = createQueryKeys('expenses', (all) => ({
  categories: () => [...all, 'categories'],
  list: (params = {}) => [...all, 'list', params],
  summary: (params = {}) => [...all, 'summary', params],
}))
