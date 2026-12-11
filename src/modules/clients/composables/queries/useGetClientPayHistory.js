import { computed, toValue } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { isOnline } from '@/sync/network'
import { clientKeys } from '@/modules/clients/cache'
import { getClientPayHistory } from '@/modules/clients/repositories'

/** Cómo paga el cliente (lo calcula el API sobre todas sus rutas). Solo con señal; sin señal queda lo último que se vio. */
export const useGetClientPayHistory = (id, { enabled = true } = {}) => {
  const { data, isLoading } = useQuery({
    queryKey: computed(() => clientKeys.payHistory(toValue(id) ?? 'none')),
    queryFn: () => getClientPayHistory(toValue(id)),
    enabled: computed(() => !!toValue(enabled) && !!toValue(id) && isOnline.value),
    staleTime: 60_000,
  })
  return { payHistory: data, isLoading }
}
