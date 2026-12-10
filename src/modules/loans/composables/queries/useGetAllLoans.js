import { useOfflinePagedQuery } from '@/composables/query'
import { useBusinessDay, useLocalQuery } from '@/sync/composables'
import { loanKeys } from '@/modules/loans/cache'
import { getAllLoans } from '@/modules/loans/repositories'
import { readLoanPage } from '@/modules/loans/local'
import { readSettings } from '@/modules/settings/local'

/**
 * Créditos de la ruta activa por páginas. Con señal del API; sin señal, los del celular con su estado recalculado a hoy.
 * `params`: los filtros de useListFilters (`filter`: active, pending, late, mora…).
 */
export const useGetAllLoans = (params) => {
  const today = useBusinessDay()
  const { data: settings } = useLocalQuery(readSettings)
  return useOfflinePagedQuery({
    queryKey: loanKeys.list,
    queryFn: getAllLoans,
    localQuery: (db, args) => readLoanPage(db, { ...args, today: today.value, overdueAfter: settings.value?.overdue_after ?? 3 }),
    params,
  })
}
