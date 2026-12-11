import { defineOfflineModule } from '@/sync/registry'

/** La caja de la persona (su base por cuenta) baja para saber con cuánto presta y paga sin señal. */
export const cashSessionsOffline = defineOfflineModule({ name: 'cashSessions', tables: { cash_sessions: 'id, status' } })
