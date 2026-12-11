import { computed, toValue } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { dashboardKeys } from '@/modules/dashboard/cache'
import { getDayStops } from '@/modules/dashboard/repositories'

/** Los clientes de hoy en el mapa con su estado (`routeId` ref o getter: una ruta o todas). Se refresca cada minuto. */
export const useGetDayStops = (routeId = null) => {
  const { data, isLoading } = useQuery({
    queryKey: computed(() => dashboardKeys.dayStops(toValue(routeId))),
    queryFn: () => getDayStops(toValue(routeId) ? { route_id: toValue(routeId) } : {}),
    refetchInterval: 60_000,
  })
  return { dayStops: data, isLoading }
}
