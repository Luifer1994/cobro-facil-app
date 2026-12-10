import { createQueryKeys } from '@/lib/query'

// ['collection-routes'] → ['collection-routes', 'list', filtros] · ['collection-routes', 'detail', id] · ['collection-routes', 'options'].
export const collectionRouteKeys = createQueryKeys('collection-routes', (all) => ({ options: () => [...all, 'options'] }))
