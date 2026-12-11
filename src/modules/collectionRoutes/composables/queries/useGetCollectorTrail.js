import { computed, toValue } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { getCollectorTrail } from '@/modules/collectionRoutes/repositories'

/** El recorrido de hoy del cobrador elegido (`userId` ref o getter; sin id no consulta). */
export const useGetCollectorTrail = (userId) => {
  const { data, isLoading } = useQuery({
    queryKey: computed(() => ['routes', 'trail', String(toValue(userId) ?? 'none')]),
    queryFn: () => getCollectorTrail(toValue(userId)),
    enabled: computed(() => Boolean(toValue(userId))),
    refetchInterval: 60_000,
  })
  return { trail: computed(() => (data.value ?? []).map((point) => ({ lat: point.latitude, lng: point.longitude }))), isLoading }
}
