import { computed, onScopeDispose, ref, watch } from 'vue'
import { useAuthStore } from '@/modules/auth/store'
import { useLocalQuery } from '@/sync/composables'
import { localDb } from '@/sync/db'
import { addSyncTask, sync } from '@/sync/engine'
import { COMMAND, onEnqueue } from '@/sync/outbox'
import { recordEvent, startTracking, stopTracking, tracking, uploadPositions } from '@/sync/tracking'
import { readSettings } from '@/modules/settings/local'
import { validatePermissions } from '@/plugins/permissions'

/** Lo que hace en la calle y deja su ubicación en el mapa en vivo. */
const FIELD_EVENTS = [COMMAND.paymentCreate, COMMAND.paymentNoPay, COMMAND.loanCreate, COMMAND.loanRenew, COMMAND.expenseCreate, COMMAND.clientCreate, COMMAND.clientLocate]

const minutesOf = (hhmm) => {
  const [h, m] = String(hhmm ?? '00:00').split(':').map(Number)
  return h * 60 + (m || 0)
}

/**
 * Comparte el recorrido del cobrador con el negocio: solo quien cobra (payments-create), con el seguimiento en vivo
 * prendido en la configuración y dentro del horario de ruta: un punto cada 25 m o cada minuto. Además, cada vez que
 * cobra, presta, marca "no pagó" o registra un gasto se guarda dónde estaba y se sube de una vez (también fuera del
 * horario de ruta). Fuera de eso el GPS queda apagado (batería y privacidad). Se monta una vez en App.vue.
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

  const sharesActivity = computed(() => !!localDb.value && validatePermissions('payments-create') && !!settings.value?.live_tracking)
  onScopeDispose(onEnqueue(async (command) => {
    if (!sharesActivity.value || !FIELD_EVENTS.includes(command.type)) return
    if (await recordEvent(localDb.value)) sync({ pull: false })
  }))
  onScopeDispose(() => stopTracking())

  return { tracking, sharing: shouldTrack }
}
