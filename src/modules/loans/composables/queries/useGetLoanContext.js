import { useQuery } from '@tanstack/vue-query'
import { loanKeys } from '@/modules/loans/cache'
import { getLoanContext } from '@/modules/loans/repositories'

/** Lo que necesita la pantalla de prestar: reglas del negocio, topes de la ruta y de quien presta, medios de entrega. */
export const useGetLoanContext = () => {
  const { data, isLoading } = useQuery({ queryKey: loanKeys.context(), queryFn: getLoanContext, staleTime: 0 })
  return { context: data, isLoading }
}
