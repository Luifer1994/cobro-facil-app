import { reactive } from 'vue'
import { isNetworkError, isOnline, markReachable, markUnreachable, network, onReconnect } from '@/sync/network'
import { onEnqueue, removeOrphanFiles } from '@/sync/outbox'
import { getMeta, setMeta } from '@/sync/db'
import { onAppReturn } from '@/lib/native'
import { backoffDelay } from '@/sync/engine/backoff'
import { withLeader } from '@/sync/engine/leader'
import { loadHolidays, pullChanges } from '@/sync/engine/pullSync'
import { pushOutbox } from '@/sync/engine/pushSync'
import { pingServer } from '@/sync/engine/syncApi'

/** Cada cuánto baja cambios con la app al frente y con señal. */
export const PULL_EVERY = 60_000

/**
 * Lo que muestran la píldora, el banner y la pantalla de sincronización.
 * phase: idle · pushing · pulling · waiting (esperando para reintentar) · paused (sesión vencida).
 */
export const syncState = reactive({
  phase: 'idle',
  lastSyncAt: null,
  lastError: null,
  nextRetryAt: null,
  progress: null,
  bootstrapping: false,
  // ¿El celular ya tiene su copia de la ruta? Antes de la primera descarga, "no encontrado" no significa nada.
  ready: false,
})

const syncedListeners = new Set()
const rejectedListeners = new Set()

/** Avisa cuando el servidor rechaza algo que subió el celular (va a "Para revisar"). */
export const onRejected = (callback) => {
  rejectedListeners.add(callback)
  return () => rejectedListeners.delete(callback)
}

/** Avisa cuando una sincronización trajo o subió algo (para refrescar lo que se ve del API). */
export const onSynced = (callback) => {
  syncedListeners.add(callback)
  return () => syncedListeners.delete(callback)
}

/** Hooks extra del ciclo (p. ej. subir posiciones GPS) que se registran desde otros módulos. */
const extraTasks = new Set()
export const addSyncTask = (task) => {
  extraTasks.add(task)
  return () => extraTasks.delete(task)
}

let session = null
let running = null
let queued = null
let attempt = 0
let retryTimer = null
let intervalTimer = null
const cleanups = []

const clearRetry = () => {
  clearTimeout(retryTimer)
  retryTimer = null
  syncState.nextRetryAt = null
}

const scheduleRetry = () => {
  clearRetry()
  const delay = backoffDelay(attempt)
  attempt += 1
  syncState.phase = 'waiting'
  syncState.nextRetryAt = new Date(Date.now() + delay).toISOString()
  retryTimer = setTimeout(() => sync(), delay)
}

async function cycle({ pull }) {
  const { db, routeId } = session
  if (!network.device || network.simulatedOffline) {
    syncState.phase = 'idle'
    return
  }
  try {
    if (!network.reachable) {
      await pingServer()
      markReachable()
    }
    syncState.phase = 'pushing'
    const { stalled, sent, rejected } = await pushOutbox(db)
    rejected.forEach((item) => rejectedListeners.forEach((callback) => callback(item)))
    for (const task of extraTasks) await task(session)
    let pulled = 0
    // Si subió algo, también baja: así la cuenta de su caja (my_box) incluye lo que acaba de subir.
    if (pull || sent) {
      syncState.phase = 'pulling'
      ;({ rows: pulled } = await pullChanges(db, {
        routeId,
        onProgress: (progress) => {
          syncState.progress = progress.firstSync ? progress : null
          syncState.bootstrapping = progress.firstSync && progress.hasMore
        },
      }))
    }
    if (sent || pulled) syncedListeners.forEach((callback) => callback({ sent, pulled }))
    markReachable()
    syncState.ready = true
    syncState.lastSyncAt = new Date().toISOString()
    await setMeta(db, 'last_sync_at', syncState.lastSyncAt)
    syncState.lastError = null
    syncState.progress = null
    syncState.bootstrapping = false
    if (stalled) return scheduleRetry()
    attempt = 0
    clearRetry()
    syncState.phase = 'idle'
  } catch (error) {
    syncState.progress = null
    syncState.bootstrapping = false
    if (error?.response?.status === 401) {
      syncState.phase = 'paused'
      syncState.lastError = 'Tu sesión venció: conéctate para renovarla.'
      return
    }
    if (isNetworkError(error)) markUnreachable()
    else syncState.lastError = error?.response?.data?.message ?? error?.message ?? 'No pudimos sincronizar.'
    scheduleRetry()
  }
}

/**
 * Pide una sincronización. Si ya hay una corriendo, deja otra en cola (una sola) para cuando termine.
 * `pull: false` solo sube la bandeja (justo después de guardar algo).
 */
export function sync({ pull = true } = {}) {
  if (!session) return Promise.resolve()
  if (running) {
    queued = { pull: pull || queued?.pull }
    return running
  }
  running = withLeader(() => cycle({ pull })).finally(() => {
    running = null
    if (queued && session) {
      const next = queued
      queued = null
      sync(next)
    }
  })
  return running
}

/** Arranca el motor para la sesión (base abierta y ruta activa). Vuelve a llamarse si cambia la ruta. */
export async function startSync({ db, routeId }) {
  stopSync()
  session = { db, routeId }
  attempt = 0
  syncState.ready = (await getMeta(db, 'bootstrapped', false)) && (await getMeta(db, 'route_id')) === routeId
  syncState.lastSyncAt = await getMeta(db, 'last_sync_at')
  await loadHolidays(db)
  // Lo que se guarda sin señal (cobros, fotos) no puede perderse: se pide al navegador que no borre esta base si le
  // falta espacio, y se limpian fotos que quedaron sin su comando.
  navigator.storage?.persist?.().catch(() => {})
  await removeOrphanFiles(db).catch(() => 0)
  cleanups.push(onReconnect(() => { attempt = 0; sync() }))
  cleanups.push(onEnqueue(() => { if (isOnline.value) sync({ pull: false }) }))
  cleanups.push(onAppReturn(() => sync()))
  intervalTimer = setInterval(() => {
    if (document.visibilityState === 'visible' && isOnline.value && !retryTimer) sync()
  }, PULL_EVERY)
  sync()
}

export function stopSync() {
  cleanups.splice(0).forEach((cleanup) => cleanup())
  clearInterval(intervalTimer)
  clearRetry()
  session = null
  queued = null
  syncState.phase = 'idle'
}

/** "Sincronizar ahora" desde la pantalla: olvida la espera y lo intenta ya. */
export function syncNow() {
  attempt = 0
  clearRetry()
  if (!network.reachable) network.reachable = true
  return sync()
}

/** Espera a que termine lo que esté corriendo (cerrar sesión, pruebas). */
export const settled = () => running ?? Promise.resolve()
