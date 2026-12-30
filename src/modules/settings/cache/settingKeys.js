import { createQueryKeys } from '@/lib/query'

// Reglas del negocio: una sola fila → ['settings', 'current']. Festivos por año → ['settings', 'holidays', país, año].
export const settingKeys = createQueryKeys('settings', (all) => ({
  current: () => [...all, 'current'],
  holidays: (year, country) => [...all, 'holidays', country, year],
}))
