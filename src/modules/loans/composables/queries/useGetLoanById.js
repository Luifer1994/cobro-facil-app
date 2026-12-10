import { useDetailQuery } from '@/composables/query'
import { loanKeys } from '@/modules/loans/cache'
import { getLoanById } from '@/modules/loans/repositories'

export const useGetLoanById = (id) => {
  const { data, isLoading } = useDetailQuery({ queryKey: loanKeys.detail, queryFn: getLoanById, id })
  return { loan: data, isLoading }
}
