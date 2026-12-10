import { computed, toValue } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { loanKeys } from '@/modules/loans/cache'
import { getLoansByClient } from '@/modules/loans/repositories'

/** Créditos de un cliente en todas sus rutas. `clientId`: ref o getter; sin id no consulta. */
export const useGetLoansByClient = (clientId) => {
  const { data, isLoading } = useQuery({
    queryKey: computed(() => loanKeys.byClient(toValue(clientId) ?? 'none')),
    queryFn: () => getLoansByClient(toValue(clientId)),
    enabled: computed(() => Boolean(toValue(clientId))),
  })
  return { loans: computed(() => data.value ?? []), isLoading }
}
