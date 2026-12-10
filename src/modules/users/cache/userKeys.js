import { createQueryKeys } from '@/lib/query'

// Query keys de usuarios: ['users'] → ['users', 'list', filtros] · ['users', 'detail', id] · ['users', 'options'].
export const userKeys = createQueryKeys('users', (all) => ({ options: () => [...all, 'options'] }))
