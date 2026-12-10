import { usePagedQuery } from '@/composables/query'
import { paymentKeys } from '@/modules/payments/cache'
import { getAllPayments } from '@/modules/payments/repositories'

/** Pagos de la ruta activa en un día, por páginas. `params`: filtros de useListFilters (date, status, payment_method_id). */
export const useGetAllPayments = (params) => usePagedQuery({ queryKey: paymentKeys.list, queryFn: getAllPayments, params })
