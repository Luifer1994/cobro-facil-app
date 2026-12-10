import { useSaveMutation } from '@/composables/query'
import { loanKeys } from '@/modules/loans/cache'
import { rejectLoan } from '@/modules/loans/repositories'

/** `reject({ id, reason }, { onSuccess })`. */
export const useRejectLoan = () => {
  const { mutate, isPending, errors } = useSaveMutation({ mutationFn: rejectLoan, invalidate: loanKeys.all })
  return { reject: mutate, isPending, errors }
}
