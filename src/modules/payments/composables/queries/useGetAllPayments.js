import { computed, toValue } from 'vue'
import { usePagedQuery } from '@/composables/query'
import { useLocalQuery } from '@/sync/composables'
import { isOnline } from '@/sync/network'
import { toPage } from '@/lib/query'
import { addDays, dateKey } from '@/lib/loan'
import { paymentKeys } from '@/modules/payments/cache'
import { readPaymentPage } from '@/modules/payments/local'
import { getAllPayments } from '@/modules/payments/repositories'

/** El celular guarda los pagos de los últimos 60 días. */
const LOCAL_DAYS = 60
const isLocalDate = (date) => !date || date >= dateKey(addDays(new Date(), -(LOCAL_DAYS - 1)))

/**
 * Pagos de la ruta activa en un día, por páginas (`params`: date, status, payment_method_id, search, page, limit).
 * Los últimos 60 días salen del celular (con los que aún no suben); un día más viejo lo pide al API.
 */
export const useGetAllPayments = (params) => {
  const local = computed(() => isLocalDate(toValue(params)?.date))
  const fromDevice = useLocalQuery((db, args) => (args.local ? readPaymentPage(db, args.params) : null), () => ({ local: local.value, params: { ...toValue(params) } }))
  const fromApi = usePagedQuery({ queryKey: paymentKeys.list, queryFn: getAllPayments, params, enabled: computed(() => !local.value && isOnline.value) })
  return {
    page: computed(() => (local.value ? (fromDevice.data.value ? toPage(fromDevice.data.value) : undefined) : fromApi.page.value)),
    isLoading: computed(() => (local.value ? fromDevice.isLoading.value : fromApi.isLoading.value)),
    isFetching: computed(() => (local.value ? false : fromApi.isFetching.value)),
    isError: computed(() => (local.value ? !!fromDevice.error.value : fromApi.isError.value)),
    refetch: fromApi.refetch,
  }
}
