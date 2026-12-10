import { computed, toValue } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useLocalQuery } from '@/sync/composables'
import { isOnline } from '@/sync/network'
import { paymentKeys } from '@/modules/payments/cache'
import { readPaymentsByLoan } from '@/modules/payments/local'
import { getPaymentsByLoan } from '@/modules/payments/repositories'

/**
 * Pagos de un crédito (también los anulados). Del celular salen los de 60 días y los que aún no suben; con señal se
 * suman los más viejos del API. `enabled` para no leerlos sin permiso.
 */
export const useGetPaymentsByLoan = (loanId, { enabled = true } = {}) => {
  const local = useLocalQuery(
    (db, args) => (args.loanId && args.enabled ? readPaymentsByLoan(db, args.loanId) : []),
    () => ({ loanId: toValue(loanId), enabled: toValue(enabled) }),
  )
  const remote = useQuery({
    queryKey: computed(() => paymentKeys.byLoan(toValue(loanId))),
    queryFn: () => getPaymentsByLoan(toValue(loanId)),
    enabled: computed(() => Boolean(toValue(loanId)) && toValue(enabled) && isOnline.value),
  })
  return {
    payments: computed(() => {
      const byId = new Map((remote.data.value ?? []).map((payment) => [payment.id, payment]))
      for (const payment of local.data.value ?? []) byId.set(payment.id, { ...byId.get(payment.id), ...payment })
      return [...byId.values()].sort((a, b) => String(b.recorded_at).localeCompare(String(a.recorded_at)))
    }),
    isLoading: local.isLoading,
  }
}
