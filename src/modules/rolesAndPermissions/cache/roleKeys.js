import { createQueryKeys } from '@/lib/query'

// Query keys de roles: ['roles'] → ['roles', 'list', filtros] · ['roles', 'detail', id] · ['roles', 'options'].
export const roleKeys = createQueryKeys('roles', (all) => ({ options: () => [...all, 'options'] }))
