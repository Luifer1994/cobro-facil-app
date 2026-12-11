import { computed } from 'vue'
import { useGetOpenBox } from '@/modules/cashSessions/composables/queries'
import { CASH_CLOSED_MESSAGE, CASH_CLOSED_SETTLER_MESSAGE } from '@/modules/cashSessions/local'
import { validatePermissions } from '@/plugins/permissions'

/**
 * Aviso de caja cerrada para quien cobra, presta o gasta (cobrador, supervisor o administrador): sin caja abierta no
 * puede hacerlo (lo frena el comando y el API). Quien liquida (cash-settle) tiene el botón para abrirse la suya.
 */
export const useCashGate = () => {
  const { data: box, isLoading } = useGetOpenBox()
  const movesMoney = computed(() => validatePermissions(['payments-create', 'loans-create', 'expenses-create']))
  const canSettle = computed(() => validatePermissions('cash-settle'))
  return {
    closed: computed(() => movesMoney.value && !isLoading.value && !box.value),
    title: 'Tu caja no está abierta',
    text: computed(() => (canSettle.value ? CASH_CLOSED_SETTLER_MESSAGE : `${CASH_CLOSED_MESSAGE} Cuando te la abran, toca actualizar.`)),
    openTo: computed(() => (canSettle.value ? { name: 'settlement', query: { open: 'me' } } : null)),
  }
}
