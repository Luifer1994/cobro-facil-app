import { useSaveMutation } from '@/composables/query'
import { loanKeys } from '@/modules/loans/cache'
import { renewLoan } from '@/modules/loans/repositories'

/** `renew({ id, ...condiciones })`. Abre el crédito nuevo. */
export const useRenewLoan = () => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: renewLoan,
    invalidate: loanKeys.all,
    redirectTo: (_, data) => ({ name: 'loans-show', params: { id: data.id } }),
  })
  return { renew: mutate, isPending, errors }
}
