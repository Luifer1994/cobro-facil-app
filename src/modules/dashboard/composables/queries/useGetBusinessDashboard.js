import { computed, toValue } from 'vue'
import { keepPreviousData, useQuery } from '@tanstack/vue-query'
import { isOnline } from '@/sync/network'
import { dashboardKeys } from '@/modules/dashboard/cache'
import { getBusinessDashboard } from '@/modules/dashboard/repositories'

/**
 * Panel del negocio (API). `params` (ref o getter): { route_id, from, to }; sin from/to es hoy. Se refresca cada minuto
 * con señal; sin señal queda lo último que se vio. Al cambiar un filtro se sigue viendo lo anterior hasta que llega lo nuevo.
 */
export const useGetBusinessDashboard = (enabled, params = () => ({})) => {
  const clean = () => Object.fromEntries(Object.entries(toValue(params) ?? {}).filter(([, value]) => value))
  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: computed(() => dashboardKeys.business(clean())),
    queryFn: () => getBusinessDashboard(clean()),
    enabled: computed(() => toValue(enabled) && isOnline.value),
    refetchInterval: 60_000,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })
  return { business: data, isLoading, isFetching, isError }
}
