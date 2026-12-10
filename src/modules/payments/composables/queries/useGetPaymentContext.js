import { computed, ref, toValue, watch } from 'vue'
import { useBusinessDay, useLocalQuery } from '@/sync/composables'
import { readPaymentContext } from '@/modules/payments/local'

/**
 * Lo que necesita la pantalla de cobrar a un crédito (`loanId` ref o getter), desde la base del celular: el crédito
 * con lo cobrado sin señal ya aplicado, medios de pago, motivos y notas rápidas del "no pagó".
 */
export const useGetPaymentContext = (loanId) => {
  const today = useBusinessDay()
  const errorMessage = ref('')
  const { data, isLoading, error } = useLocalQuery(
    (db, args) => (args.loanId ? readPaymentContext(db, args.loanId, args) : null),
    () => ({ loanId: toValue(loanId), today: today.value }),
  )
  watch(error, (value) => { errorMessage.value = value?.message ?? '' })
  return {
    context: computed(() => (error.value ? null : data.value)),
    isLoading,
    isError: computed(() => !!error.value),
    errorMessage,
  }
}
