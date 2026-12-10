import { computed, toValue } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useBusinessDay, useLocalQuery, useLocalSession } from '@/sync/composables'
import { isOnline } from '@/sync/network'
import { paymentKeys } from '@/modules/payments/cache'
import { readPayment } from '@/modules/payments/local'
import { getPaymentById } from '@/modules/payments/repositories'

/**
 * Un pago con su recibo. Primero el del celular (los de 60 días y los que aún no suben); si no está (un pago viejo) y
 * hay señal, lo pide al API.
 */
export const useGetPaymentById = (id) => {
  const today = useBusinessDay()
  const { business } = useLocalSession()
  const local = useLocalQuery((db, args) => (args.id ? readPayment(db, args.id, args) : null), () => ({ id: toValue(id), today: today.value, business: business.value }))
  const remote = useQuery({
    queryKey: computed(() => paymentKeys.detail(toValue(id))),
    queryFn: () => getPaymentById(toValue(id)),
    enabled: computed(() => !!toValue(id) && !local.isLoading.value && !local.data.value && isOnline.value),
  })
  return {
    payment: computed(() => local.data.value ?? remote.data.value ?? null),
    isLoading: computed(() => local.isLoading.value || (!local.data.value && remote.isLoading.value && isOnline.value)),
  }
}
