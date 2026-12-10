import { useQueryClient } from '@tanstack/vue-query'
import { useSaveMutation } from '@/composables/query'
import { loanKeys } from '@/modules/loans/cache'
import { paymentKeys } from '@/modules/payments/cache'
import { createPayment } from '@/modules/payments/repositories'

/** Registra el pago y abre su recibo. Refresca la ruta del día y los créditos (cambian saldo y estado). */
export const useCreatePayment = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: createPayment,
    invalidate: paymentKeys.all,
    onSaved: () => queryClient.invalidateQueries({ queryKey: loanKeys.all }),
    redirectTo: (_variables, payment) => ({ name: 'payments-receipt', params: { id: payment?.id } }),
  })
  return { create: mutate, isPending, errors }
}
