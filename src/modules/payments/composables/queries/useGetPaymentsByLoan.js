import { computed, toValue } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { paymentKeys } from '@/modules/payments/cache'
import { getPaymentsByLoan } from '@/modules/payments/repositories'

/** Pagos de un crédito (también los anulados). `enabled` para no pedirlos sin permiso. */
export const useGetPaymentsByLoan = (loanId, { enabled = true } = {}) => {
  const { data, isLoading } = useQuery({
    queryKey: computed(() => paymentKeys.byLoan(toValue(loanId))),
    queryFn: () => getPaymentsByLoan(toValue(loanId)),
    enabled: computed(() => Boolean(toValue(loanId)) && toValue(enabled)),
  })
  return { payments: computed(() => data.value ?? []), isLoading }
}
