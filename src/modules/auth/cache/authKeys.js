import { createQueryKeys } from '@/lib/query'

// ['auth', 'session'] → el perfil fresco de auth/me.
export const authKeys = createQueryKeys('auth', (all) => ({ session: [...all, 'session'] }))
