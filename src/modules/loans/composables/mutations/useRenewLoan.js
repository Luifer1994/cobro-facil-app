import { toValue } from 'vue'
import { useSaveMutation } from '@/composables/query'
import { useLocalSession } from '@/sync/composables'
import { uuidv7 } from '@/sync/outbox'
import { saveLoan } from '@/modules/loans/commands'

/** `renew({ id, ...condiciones })` (con o sin señal). Abre el crédito nuevo. `context`: ref de useGetLoanContext. */
export const useRenewLoan = (context) => {
  const { db, session } = useLocalSession()
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: ({ id, returnTo, ...data }) => saveLoan(db(), { ...data, id: uuidv7(), previous_loan_id: id }, { context: toValue(context), session: session() }),
    // Al crédito nuevo; su flecha vuelve a donde se empezó (el cliente, Cobrar hoy…).
    redirectTo: (variables, data) => ({ name: 'loans-show', params: { id: data.id }, query: variables?.returnTo ? { from: variables.returnTo } : {} }),
  })
  return { renew: mutate, isPending, errors }
}
