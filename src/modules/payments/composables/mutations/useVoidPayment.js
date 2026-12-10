import { useSaveMutation } from '@/composables/query'
import { syncNow } from '@/sync/engine'
import { paymentKeys } from '@/modules/payments/cache'
import { voidPayment } from '@/modules/payments/repositories'

/**
 * `voidPayment({ id, reason }, { onSuccess })`: lo abonado vuelve al crédito. Anular necesita conexión (decide sobre plata
 * con el estado más fresco); al terminar baja los cambios para que el celular quede igual al servidor.
 */
export const useVoidPayment = () => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: voidPayment,
    invalidate: paymentKeys.all,
    onSaved: () => syncNow(),
  })
  return { voidPayment: mutate, isPending, errors }
}
