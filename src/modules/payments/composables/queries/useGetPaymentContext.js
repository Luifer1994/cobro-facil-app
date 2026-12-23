import { computed, ref, toValue, watch } from 'vue'
import { useBusinessDay, useLocalQuery, useRouteData } from '@/sync/composables'
import { readPaymentContext } from '@/modules/payments/local'
import { useAuthStore } from '@/modules/auth/store'

/**
 * Lo que necesita la pantalla de cobrar a un crédito (`loanId` ref o getter), desde la base del celular: el crédito
 * con lo cobrado sin señal ya aplicado, medios de pago, motivos y notas rápidas del "no pagó".
 */
export const useGetPaymentContext = (loanId) => {
  const today = useBusinessDay()
  const auth = useAuthStore()
  const route = useRouteData()
  const errorMessage = ref('')
  const { data, isLoading, error } = useLocalQuery(
    (db, args) => (args.loanId ? readPaymentContext(db, args.loanId, args) : null),
    () => ({ loanId: toValue(loanId), today: today.value, userId: auth.user?.id ?? null }),
  )
  // Sin ruta lista, "no encontrado" dice por qué (sin ruta, sin señal, falló la descarga).
  watch([error, route.notice], ([value, notice]) => { errorMessage.value = value ? (notice ? `${notice.title}. ${notice.text}` : value.message ?? '') : '' })
  // Mientras baja la ruta por primera vez, "no encontrado" es "todavía no ha llegado".
  const waiting = computed(() => route.preparing.value && !!error.value)
  return {
    context: computed(() => (error.value ? null : data.value)),
    isLoading: computed(() => isLoading.value || waiting.value),
    isError: computed(() => !!error.value && !waiting.value),
    errorMessage,
  }
}
