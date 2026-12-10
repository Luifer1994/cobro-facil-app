import { useSaveMutation } from '@/composables/query'
import { paymentMethodKeys } from '@/modules/paymentMethods/cache'
import { updatePaymentMethod } from '@/modules/paymentMethods/repositories'

/** Interruptores de la tarjeta (activo, pedir captura): `toggle({ id, is_active })` sin salir del listado. */
export const useTogglePaymentMethod = () => {
  const { mutate, isPending } = useSaveMutation({
    mutationFn: updatePaymentMethod,
    invalidate: paymentMethodKeys.lists(),
  })
  return { toggle: mutate, isPending }
}
