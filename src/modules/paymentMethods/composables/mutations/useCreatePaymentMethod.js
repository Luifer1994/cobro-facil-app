import { useSaveMutation } from '@/composables/query'
import { paymentMethodKeys } from '@/modules/paymentMethods/cache'
import { createPaymentMethod } from '@/modules/paymentMethods/repositories'

export const useCreatePaymentMethod = () => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: createPaymentMethod,
    invalidate: paymentMethodKeys.all,
    redirectTo: { name: 'payment-methods-list' },
  })
  return { create: mutate, isPending, errors }
}
