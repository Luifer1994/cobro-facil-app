import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { collectionRouteKeys } from '@/modules/collectionRoutes/cache'
import { ROUTE_OPTIONS_LIMIT } from '@/modules/collectionRoutes/constants'
import { getAllCollectionRoutes } from '@/modules/collectionRoutes/repositories'

/** Rutas activas como opciones `{ label, value }` (formulario de usuario). `enabled`: ref o getter. */
export const useGetCollectionRouteOptions = (enabled = true) => {
  const query = useQuery({
    queryKey: collectionRouteKeys.options(),
    queryFn: () => getAllCollectionRoutes({ page: 1, limit: ROUTE_OPTIONS_LIMIT, active: 1 }),
    select: (source) => (source?.data ?? []).map((route) => ({ label: route.name, value: route.id })),
    enabled,
  })
  return { options: computed(() => query.data.value ?? []), isLoading: query.isLoading }
}
