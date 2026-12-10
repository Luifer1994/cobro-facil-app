import { createQueryKeys } from '@/lib/query'

// Reglas del negocio: una sola fila → ['settings', 'current']. Festivos por año → ['settings', 'holidays', año].
export const settingKeys = createQueryKeys('settings', (all) => ({
  current: () => [...all, 'current'],
  holidays: (year) => [...all, 'holidays', year],
}))
