import { useSaveMutation } from '@/composables/query'
import { paymentMethodKeys } from '@/modules/paymentMethods/cache'
import { updatePaymentMethod } from '@/modules/paymentMethods/repositories'

/** `update({ id, ...datos })` desde el formulario: guarda y vuelve al listado. */
export const useUpdatePaymentMethod = () => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: updatePaymentMethod,
    invalidate: paymentMethodKeys.all,
    redirectTo: { name: 'payment-methods-list' },
  })
  return { update: mutate, isPending, errors }
}
