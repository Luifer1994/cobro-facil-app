import { useSaveMutation } from '@/composables/query'
import { useLocalSession } from '@/sync/composables'
import { createPayment } from '@/modules/payments/commands'

/**
 * Registra el pago en el celular (sube solo, con o sin señal) y abre su recibo. `create({ id, loanId, amount, methodId,
 * evidence, note, position })`. La ruta del día y el crédito se actualizan solos porque leen la base local.
 */
export const useCreatePayment = () => {
  const { db, session } = useLocalSession()
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: (input) => createPayment(db(), input, session()),
    redirectTo: (_variables, payment) => ({ name: 'payments-receipt', params: { id: payment?.id } }),
  })
  return { create: mutate, isPending, errors }
}
