import { createQueryKeys } from '@/lib/query'

// Query keys del catálogo de permisos (agrupados): ['permissions', 'groups'].
export const permissionKeys = createQueryKeys('permissions', (all) => ({ groups: () => [...all, 'groups'] }))
