import { computed, toValue } from 'vue'
import { usePagedQuery } from '@/composables/query'
import { collectionRouteKeys } from '@/modules/collectionRoutes/cache'
import { getRouteLoans } from '@/modules/collectionRoutes/repositories'

/** Créditos de una ruta (no la activa) por páginas: en celular se juntan para el scroll infinito. `params` lleva `routeId` y los filtros (reactive o getter). */
export const useGetRouteLoans = (params) => usePagedQuery({
  queryKey: collectionRouteKeys.loans,
  queryFn: getRouteLoans,
  params,
  enabled: computed(() => !!toValue(params)?.routeId),
})
