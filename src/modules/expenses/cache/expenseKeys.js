import { createQueryKeys } from '@/lib/query'

// ['expenses'] → categorías del API (para administrarlas).
export const expenseKeys = createQueryKeys('expenses', (all) => ({
  categories: () => [...all, 'categories'],
}))
