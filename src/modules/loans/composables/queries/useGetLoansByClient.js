import { computed, toValue } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useBusinessDay, useLocalQuery } from '@/sync/composables'
import { isOnline } from '@/sync/network'
import { loanKeys } from '@/modules/loans/cache'
import { getLoansByClient } from '@/modules/loans/repositories'
import { readLoansByClient } from '@/modules/loans/local'
import { readSettings } from '@/modules/settings/local'

/**
 * Créditos de un cliente. Del celular salen los de la ruta (con lo que aún no sube); con señal se suman los de sus otras
 * rutas del API. `clientId`: ref o getter; sin id no consulta.
 */
export const useGetLoansByClient = (clientId) => {
  const today = useBusinessDay()
  const local = useLocalQuery(
    async (db, args) => (args.clientId ? readLoansByClient(db, args.clientId, { today: args.today, overdueAfter: (await readSettings(db)).overdue_after }) : []),
    () => ({ clientId: toValue(clientId), today: today.value }),
  )
  const remote = useQuery({
    queryKey: computed(() => loanKeys.byClient(toValue(clientId) ?? 'none')),
    queryFn: () => getLoansByClient(toValue(clientId)),
    enabled: computed(() => Boolean(toValue(clientId)) && isOnline.value),
  })
  return {
    loans: computed(() => {
      const byId = new Map((remote.data.value ?? []).map((loan) => [loan.id, loan]))
      for (const loan of local.data.value ?? []) byId.set(loan.id, { ...byId.get(loan.id), ...loan })
      return [...byId.values()]
    }),
    isLoading: computed(() => local.isLoading.value && (!isOnline.value || remote.isLoading.value)),
  }
}
