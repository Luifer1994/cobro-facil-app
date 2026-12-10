import { computed, onScopeDispose, ref, watch } from 'vue'
import { useAuthStore } from '@/modules/auth/store'
import { useLocalQuery } from '@/sync/composables'
import { localDb } from '@/sync/db'
import { addSyncTask } from '@/sync/engine'
import { startTracking, stopTracking, tracking, uploadPositions } from '@/sync/tracking'
import { readSettings } from '@/modules/settings/local'
import { validatePermissions } from '@/plugins/permissions'

const minutesOf = (hhmm) => {
  const [h, m] = String(hhmm ?? '00:00').split(':').map(Number)
  return h * 60 + (m || 0)
}

/**
 * Comparte el recorrido del cobrador con el negocio: solo quien cobra (payments-create), con el seguimiento en vivo
 * prendido en la configuración y dentro del horario de ruta. Fuera de eso el GPS queda apagado (batería y privacidad).
 * Se monta una vez en App.vue.
 */
export const useLiveTracking = () => {
  const auth = useAuthStore()
  const { data: settings } = useLocalQuery(readSettings)
  const now = ref(new Date())
  const timer = setInterval(() => { now.value = new Date() }, 60_000)
  onScopeDispose(() => clearInterval(timer))

  const inRouteHours = computed(() => {
    const value = settings.value
    if (!value) return false
    const minute = now.value.getHours() * 60 + now.value.getMinutes()
    return minute >= minutesOf(value.route_starts_at) && minute <= minutesOf(value.route_ends_at)
  })
  const shouldTrack = computed(() => !!localDb.value && !!auth.activeRouteId && validatePermissions('payments-create') && !!settings.value?.live_tracking && inRouteHours.value)

  const removeTask = addSyncTask(uploadPositions)
  onScopeDispose(removeTask)

  watch(shouldTrack, (value) => (value ? startTracking(localDb.value) : stopTracking()), { immediate: true })
  onScopeDispose(() => stopTracking())

  return { tracking, sharing: shouldTrack }
}
