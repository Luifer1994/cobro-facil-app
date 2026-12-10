import { useSaveMutation } from '@/composables/query'
import { paymentKeys } from '@/modules/payments/cache'
import { createNoPay } from '@/modules/payments/repositories'

/** "No pagó": guarda la visita y vuelve a la ruta del día. */
export const useCreateNoPay = () => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: createNoPay,
    invalidate: paymentKeys.all,
    redirectTo: { name: 'payments-day' },
  })
  return { saveNoPay: mutate, isPending, errors }
}
