import { usePagedQuery } from '@/composables/query'
import { paymentMethodKeys } from '@/modules/paymentMethods/cache'
import { getAllPaymentMethods } from '@/modules/paymentMethods/repositories'

/** Medios de pago por páginas; los del sistema (el efectivo) primero. `params`: los filtros de useListFilters. */
export const useGetAllPaymentMethods = (params) => usePagedQuery({ queryKey: paymentMethodKeys.list, queryFn: getAllPaymentMethods, params })
