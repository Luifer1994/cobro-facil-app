import { useQueryClient } from '@tanstack/vue-query'
import { useSaveMutation } from '@/composables/query'
import { loanKeys } from '@/modules/loans/cache'
import { paymentKeys } from '@/modules/payments/cache'
import { voidPayment } from '@/modules/payments/repositories'

/** `voidPayment({ id, reason }, { onSuccess })`: lo abonado vuelve al crédito. */
export const useVoidPayment = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: voidPayment,
    invalidate: paymentKeys.all,
    onSaved: () => queryClient.invalidateQueries({ queryKey: loanKeys.all }),
  })
  return { voidPayment: mutate, isPending, errors }
}
