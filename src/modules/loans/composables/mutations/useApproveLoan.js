import { useSaveMutation } from '@/composables/query'
import { loanKeys } from '@/modules/loans/cache'
import { approveLoan } from '@/modules/loans/repositories'

export const useApproveLoan = () => {
  const { mutate, isPending } = useSaveMutation({ mutationFn: approveLoan, invalidate: loanKeys.all })
  return { approve: mutate, isPending }
}
