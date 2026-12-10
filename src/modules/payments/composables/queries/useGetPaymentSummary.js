import { computed, toValue } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { paymentKeys } from '@/modules/payments/cache'
import { getPaymentSummary } from '@/modules/payments/repositories'

/** Lo cobrado en el día (`date` ref o getter, Y-m-d) por medio de pago. */
export const useGetPaymentSummary = (date) => {
  const { data, isLoading } = useQuery({
    queryKey: computed(() => paymentKeys.summary(toValue(date))),
    queryFn: () => getPaymentSummary(toValue(date) ? { date: toValue(date) } : {}),
  })
  return { summary: data, isLoading }
}
