import { defineOfflineModule } from '@/sync/registry'

/** La ruta en la que se trabaja baja con sus topes (prestar sin señal respeta el tope de la ruta). */
export const collectionRoutesOffline = defineOfflineModule({ name: 'collectionRoutes', tables: { routes: 'id' } })
