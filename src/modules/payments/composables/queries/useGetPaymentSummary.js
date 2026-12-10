import { computed, toValue } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useLocalQuery } from '@/sync/composables'
import { isOnline } from '@/sync/network'
import { addDays, dateKey } from '@/lib/loan'
import { paymentKeys } from '@/modules/payments/cache'
import { readPaymentSummary } from '@/modules/payments/local'
import { getPaymentSummary } from '@/modules/payments/repositories'

const isLocalDate = (date) => !date || date >= dateKey(addDays(new Date(), -59))

/** Lo cobrado en el día (`date` ref o getter, Y-m-d) por medio de pago: del celular si es de los últimos 60 días. */
export const useGetPaymentSummary = (date) => {
  const day = computed(() => toValue(date) || dateKey(new Date()))
  const local = computed(() => isLocalDate(day.value))
  const fromDevice = useLocalQuery((db, args) => (args.local ? readPaymentSummary(db, args) : null), () => ({ local: local.value, date: day.value }))
  const fromApi = useQuery({
    queryKey: computed(() => paymentKeys.summary(day.value)),
    queryFn: () => getPaymentSummary({ date: day.value }),
    enabled: computed(() => !local.value && isOnline.value),
  })
  return {
    summary: computed(() => (local.value ? fromDevice.data.value : fromApi.data.value)),
    isLoading: computed(() => (local.value ? fromDevice.isLoading.value : fromApi.isLoading.value)),
  }
}
