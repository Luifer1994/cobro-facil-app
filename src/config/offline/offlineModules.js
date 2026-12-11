import { registerOfflineModules } from '@/sync/registry'
import { cashSessionsOffline } from '@/modules/cashSessions/offline'
import { clientsOffline } from '@/modules/clients/offline'
import { collectionRoutesOffline } from '@/modules/collectionRoutes/offline'
import { expensesOffline } from '@/modules/expenses/offline'
import { loansOffline } from '@/modules/loans/offline'
import { paymentMethodsOffline } from '@/modules/paymentMethods/offline'
import { paymentsOffline } from '@/modules/payments/offline'
import { settingsOffline } from '@/modules/settings/offline'

/**
 * Los módulos que funcionan sin señal (ver src/sync/registry). Se registran antes de abrir la base del celular.
 * Para sumar uno: su manifiesto en modules/<módulo>/offline/ y una línea aquí.
 */
export const OFFLINE_MODULES = [
  settingsOffline, collectionRoutesOffline, paymentMethodsOffline, cashSessionsOffline,
  clientsOffline, loansOffline, paymentsOffline, expensesOffline,
]

registerOfflineModules(OFFLINE_MODULES)
