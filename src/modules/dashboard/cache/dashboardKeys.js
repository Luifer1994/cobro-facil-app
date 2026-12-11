import { createQueryKeys } from '@/lib/query'

export const dashboardKeys = createQueryKeys('dashboard', (all) => ({
  business: (params = {}) => [...all, 'business', params],
  dayStops: (routeId) => [...all, 'day-stops', String(routeId ?? 'all')],
}))
