import { computed, toValue } from 'vue'
import { usePagedQuery } from '@/composables/query'
import { collectionRouteKeys } from '@/modules/collectionRoutes/cache'
import { getRoutePayments } from '@/modules/collectionRoutes/repositories'

/** Cobros de una ruta (no la activa) por páginas, en el periodo elegido. `params` lleva `routeId` y los filtros (reactive o getter). */
export const useGetRoutePayments = (params) => usePagedQuery({
  queryKey: collectionRouteKeys.payments,
  queryFn: getRoutePayments,
  params,
  enabled: computed(() => !!toValue(params)?.routeId),
})
