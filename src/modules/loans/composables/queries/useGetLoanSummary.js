import { useQuery } from '@tanstack/vue-query'
import { loanKeys } from '@/modules/loans/cache'
import { getLoanSummary } from '@/modules/loans/repositories'

/** Cifras de la cartera de la ruta activa: prestado, por cobrar, vencido y por aprobar. */
export const useGetLoanSummary = () => {
  const { data, isLoading } = useQuery({ queryKey: loanKeys.summary(), queryFn: getLoanSummary })
  return { summary: data, isLoading }
}
