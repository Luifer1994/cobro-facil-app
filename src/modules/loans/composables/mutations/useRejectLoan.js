import { useSaveMutation } from '@/composables/query'
import { syncNow } from '@/sync/engine'
import { loanKeys } from '@/modules/loans/cache'
import { rejectLoan } from '@/modules/loans/repositories'

/** `reject({ id, reason }, { onSuccess })`. */
export const useRejectLoan = () => {
  const { mutate, isPending, errors } = useSaveMutation({ mutationFn: rejectLoan, invalidate: loanKeys.all, onSaved: () => syncNow() })
  return { reject: mutate, isPending, errors }
}
