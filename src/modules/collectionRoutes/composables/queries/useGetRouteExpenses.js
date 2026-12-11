import { computed, toValue } from 'vue'
import { usePagedQuery } from '@/composables/query'
import { collectionRouteKeys } from '@/modules/collectionRoutes/cache'
import { getRouteExpenses } from '@/modules/collectionRoutes/repositories'

/** Gastos de una ruta (no la activa) por páginas, en el periodo elegido. `params` lleva `routeId` y los filtros (reactive o getter). */
export const useGetRouteExpenses = (params) => usePagedQuery({
  queryKey: collectionRouteKeys.expenses,
  queryFn: getRouteExpenses,
  params,
  enabled: computed(() => !!toValue(params)?.routeId),
})
