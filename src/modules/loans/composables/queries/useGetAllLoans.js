import { usePagedQuery } from '@/composables/query'
import { loanKeys } from '@/modules/loans/cache'
import { getAllLoans } from '@/modules/loans/repositories'

/** Créditos de la ruta activa por páginas. `params`: los filtros de useListFilters (`filter`: active, pending, late…). */
export const useGetAllLoans = (params) => usePagedQuery({ queryKey: loanKeys.list, queryFn: getAllLoans, params })
