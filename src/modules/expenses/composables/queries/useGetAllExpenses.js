import { useOfflinePagedQuery } from '@/composables/query'
import { expenseKeys } from '@/modules/expenses/cache'
import { getAllExpenses } from '@/modules/expenses/repositories'
import { readExpensePage } from '@/modules/expenses/local'

/**
 * Gastos de la ruta activa por páginas. Con señal del API (todo el historial); sin señal, los del celular (los últimos
 * 60 días, con lo que aún no sube). `params`: los filtros de useListFilters (from, to, expense_category_id, status, spent_by).
 */
export const useGetAllExpenses = (params) => useOfflinePagedQuery({
  queryKey: expenseKeys.list,
  queryFn: getAllExpenses,
  localQuery: readExpensePage,
  params,
})
