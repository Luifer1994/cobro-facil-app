import { createQueryKeys } from '@/lib/query'

// Reglas del negocio: una sola fila → ['settings', 'current'].
export const settingKeys = createQueryKeys('settings', (all) => ({
  current: () => [...all, 'current'],
}))
