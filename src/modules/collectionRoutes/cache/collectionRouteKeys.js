import { createQueryKeys } from '@/lib/query'

// ['collection-routes'] → ['collection-routes', 'list', filtros] · ['collection-routes', 'detail', id] · ['collection-routes', 'options'].
// Los listados del detalle de una ruta: ['collection-routes', 'loans' | 'payments' | 'expenses', { routeId, ...filtros }].
export const collectionRouteKeys = createQueryKeys('collection-routes', (all) => ({
  options: () => [...all, 'options'],
  loans: (params) => [...all, 'loans', params],
  payments: (params) => [...all, 'payments', params],
  expenses: (params) => [...all, 'expenses', params],
}))
