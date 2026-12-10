import { createQueryKeys } from '@/lib/query'

// Query keys de usuarios: ['users'] → ['users', 'list', filtros] · ['users', 'detail', id].
export const userKeys = createQueryKeys('users')
