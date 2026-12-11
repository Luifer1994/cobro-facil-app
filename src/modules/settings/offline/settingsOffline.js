import { defineOfflineModule } from '@/sync/registry'

/** Las reglas del negocio bajan para calcular cuotas, mora y topes sin señal. */
export const settingsOffline = defineOfflineModule({ name: 'settings', tables: { settings: 'id' } })
