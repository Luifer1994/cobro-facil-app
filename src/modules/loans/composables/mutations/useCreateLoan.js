import { toValue } from 'vue'
import { useSaveMutation } from '@/composables/query'
import { useLocalSession } from '@/sync/composables'
import { uuidv7 } from '@/sync/outbox'
import { saveLoan } from '@/modules/loans/commands'

/** Presta (con o sin señal) y abre el crédito (activo o por aprobar). `context`: ref de useGetLoanContext. */
export const useCreateLoan = (context) => {
  const { db, session } = useLocalSession()
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: (data) => saveLoan(db(), { ...data, id: data.id ?? uuidv7() }, { context: toValue(context), session: session() }),
    redirectTo: (_, data) => ({ name: 'loans-show', params: { id: data.id } }),
  })
  return { create: mutate, isPending, errors }
}
