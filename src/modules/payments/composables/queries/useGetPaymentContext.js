import { computed, toValue } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { paymentKeys } from '@/modules/payments/cache'
import { getPaymentContext } from '@/modules/payments/repositories'

/** Lo que necesita la pantalla de cobrar a un crédito (`loanId` ref o getter). Siempre fresco: el saldo cambia. */
export const useGetPaymentContext = (loanId) => {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: computed(() => paymentKeys.context(toValue(loanId))),
    queryFn: () => getPaymentContext(toValue(loanId)),
    enabled: computed(() => Boolean(toValue(loanId))),
    staleTime: 0,
    retry: false,
  })
  return {
    context: data,
    isLoading,
    isError,
    errorMessage: computed(() => error.value?.response?.data?.message ?? error.value?.response?.data?.error ?? ''),
  }
}
