import { useSaveMutation } from '@/composables/query'
import { loanKeys } from '@/modules/loans/cache'
import { createLoan } from '@/modules/loans/repositories'

/** Al crear abre el crédito (activo o por aprobar). */
export const useCreateLoan = () => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: createLoan,
    invalidate: loanKeys.all,
    redirectTo: (_, data) => ({ name: 'loans-show', params: { id: data.id } }),
  })
  return { create: mutate, isPending, errors }
}
