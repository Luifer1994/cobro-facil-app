import { usePagedQuery } from '@/composables/query'
import { collectionRouteKeys } from '@/modules/collectionRoutes/cache'
import { getAllCollectionRoutes } from '@/modules/collectionRoutes/repositories'

/** Rutas del negocio por páginas. `params`: los filtros de useListFilters. */
export const useGetAllCollectionRoutes = (params) => usePagedQuery({ queryKey: collectionRouteKeys.list, queryFn: getAllCollectionRoutes, params })
