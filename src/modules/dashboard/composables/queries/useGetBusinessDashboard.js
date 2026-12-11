import { computed, toValue } from 'vue'
import { keepPreviousData, useQuery } from '@tanstack/vue-query'
import { isOnline } from '@/sync/network'
import { dashboardKeys } from '@/modules/dashboard/cache'
import { getBusinessDashboard } from '@/modules/dashboard/repositories'

/** Panel del negocio (API). Se refresca cada minuto con señal; sin señal queda lo último que se vio. */
export const useGetBusinessDashboard = (enabled, routeId = null) => {
  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: computed(() => dashboardKeys.business(toValue(routeId))),
    queryFn: () => getBusinessDashboard(toValue(routeId) ? { route_id: toValue(routeId) } : {}),
    enabled: computed(() => toValue(enabled) && isOnline.value),
    refetchInterval: 60_000,
    // Al cambiar de ruta se sigue viendo lo anterior hasta que llega lo nuevo (los filtros no parpadean).
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })
  return { business: data, isLoading, isFetching, isError }
}
