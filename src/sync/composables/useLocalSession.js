import { computed } from 'vue'
import { useAuthStore } from '@/modules/auth/store'
import { localDb, requireDb } from '@/sync/db'

/**
 * Lo que un comando necesita saber de la sesión (ruta activa, quién lo hace y el negocio para el recibo) y la base
 * abierta. Las mutations lo pasan a los comandos, que no leen stores.
 */
export const useLocalSession = () => {
  const auth = useAuthStore()
  const session = () => ({ routeId: auth.activeRouteId, userId: auth.user?.id ?? null, userName: auth.user?.name ?? '' })
  return {
    ready: computed(() => !!localDb.value && !!auth.activeRouteId),
    session,
    business: computed(() => ({ name: auth.tenant?.name ?? '', document_type: auth.tenant?.document_type ?? null, document_number: auth.tenant?.document_number ?? null })),
    db: requireDb,
  }
}
