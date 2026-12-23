import { onScopeDispose, watch } from 'vue'
import { useQueryClient } from '@tanstack/vue-query'
import { useAuthStore } from '@/modules/auth/store'
import { closeLocalDb, openLocalDb } from '@/sync/db'
import { watchNetwork } from '@/sync/network'
import { onRejected, onSynced, startSync, stopSync } from '@/sync/engine'
import { commandMeta } from '@/sync/registry'
import { useNotify } from '@/composables/feedback'

/**
 * Abre la base del negocio y usuario, y prende el motor con la ruta activa. Al cambiar de ruta o de negocio lo
 * vuelve a armar; al salir lo apaga (la base queda: se borra solo al cerrar sesión con todo subido).
 * Se monta una sola vez en App.vue.
 */
export const useSyncLifecycle = () => {
  const auth = useAuthStore()
  const queryClient = useQueryClient()
  watchNetwork()
  // Lo que se ve del API (listas con señal, panel) se refresca cuando la sincronización trae o sube algo.
  onScopeDispose(onSynced(() => queryClient.invalidateQueries({ refetchType: 'active' })))
  // Lo que el servidor no acepta se avisa de una vez (y queda en Sincronización → Para revisar).
  const notify = useNotify()
  onScopeDispose(onRejected((item) => notify.error(`${commandMeta(item.type)?.title ?? 'Registro'} no aceptado: ${item.label}`, item.message)))

  // Cada valor por aparte: refrescar el perfil no reinicia el motor si el negocio, el usuario y la ruta son los mismos.
  watch([() => auth.tenantId, () => auth.user?.id, () => auth.activeRouteId], ([tenantId, userId, routeId]) => {
    if (!tenantId || !userId) {
      stopSync()
      closeLocalDb()
      return
    }
    const db = openLocalDb(tenantId, userId)
    if (!routeId) return stopSync()
    startSync({ db, routeId })
  }, { immediate: true })
}
