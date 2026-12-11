import { computed } from 'vue'
import { useGetOpenBox } from '@/modules/cashSessions/composables/queries'
import { CASH_CLOSED_MESSAGE } from '@/modules/cashSessions/local'
import { validatePermissions } from '@/plugins/permissions'

/**
 * Aviso de caja cerrada para quien trabaja en la calle: sin caja abierta no puede cobrar, prestar ni gastar (lo frena
 * el comando y el API). La oficina (cash-settle) no lo ve: ella abre las cajas.
 */
export const useCashGate = () => {
  const { data: box, isLoading } = useGetOpenBox()
  const worksStreet = computed(() => !validatePermissions('cash-settle') && validatePermissions(['payments-create', 'loans-create', 'expenses-create']))
  return {
    closed: computed(() => worksStreet.value && !isLoading.value && !box.value),
    title: 'Tu caja no está abierta',
    text: `${CASH_CLOSED_MESSAGE} Cuando te la abran, toca actualizar.`,
  }
}
