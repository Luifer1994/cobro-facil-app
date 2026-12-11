import { useSaveMutation } from '@/composables/query'
import { useLocalSession } from '@/sync/composables'
import { collectPayment } from '@/modules/payments/commands'

/**
 * Registra el cobro en el celular (sube solo, con o sin señal) y abre su recibo. Con uno o varios medios:
 * `create({ id, groupId, loanId, parts: [{ methodId, amount, isCash }], evidence, note, position })`.
 * La ruta del día y el crédito se actualizan solos porque leen la base local.
 */
export const useCreatePayment = () => {
  const { db, session } = useLocalSession()
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: (input) => collectPayment(db(), input, session()),
    redirectTo: (_variables, payment) => ({ name: 'payments-receipt', params: { id: payment?.id } }),
  })
  return { create: mutate, isPending, errors }
}
