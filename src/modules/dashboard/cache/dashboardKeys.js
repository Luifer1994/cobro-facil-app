import { createQueryKeys } from '@/lib/query'

export const dashboardKeys = createQueryKeys('dashboard', (all) => ({
  business: (routeId) => [...all, 'business', String(routeId ?? 'all')],
  dayStops: (routeId) => [...all, 'day-stops', String(routeId ?? 'all')],
}))
