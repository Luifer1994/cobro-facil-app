import { computed, reactive } from 'vue'
import { Capacitor } from '@capacitor/core'
import { Network } from '@capacitor/network'
import { storageGet, storageSet } from '@/lib/storage'

/** Sin hablar con el servidor más de esto, la app pide conectarse para seguir (no borra nada). */
export const OFFLINE_GRACE_HOURS = 72
const CONTACT_KEY = 'cf:last-contact'

/**
 * ¿Hay conexión de verdad? El sistema dice si hay red (`device`), pero con señal mala puede decir "en línea" y las
 * peticiones no salir: por eso `reachable` lo baja el motor cuando el servidor no responde a tiempo y lo sube la
 * siguiente respuesta buena. La app usa `isOnline`, que exige las dos cosas.
 */
export const network = reactive({
  device: typeof navigator === 'undefined' ? true : navigator.onLine,
  reachable: true,
  connectionType: 'unknown',
  lastContactAt: storageGet(CONTACT_KEY, null),
  // "Simular que no hay señal" (pantalla Sincronización): para probar el modo sin internet con la red prendida.
  simulatedOffline: false,
})

export const isOnline = computed(() => network.device && network.reachable && !network.simulatedOffline)

/** ¿Pasaron más de OFFLINE_GRACE_HOURS sin contacto con el servidor? Se revisa con `now` (reloj que avanza). */
export const graceExpired = (now = Date.now()) => !!network.lastContactAt && !isOnline.value
  && now - new Date(network.lastContactAt).getTime() > OFFLINE_GRACE_HOURS * 3600_000

const listeners = new Set()

/** Avisa cuando vuelve la red (para subir lo pendiente al instante). Devuelve la función para dejar de escuchar. */
export const onReconnect = (callback) => {
  listeners.add(callback)
  return () => listeners.delete(callback)
}

const setDevice = (connected, type = network.connectionType) => {
  const wasOnline = isOnline.value
  network.device = connected
  network.connectionType = type
  if (connected) network.reachable = true
  if (!wasOnline && isOnline.value) listeners.forEach((callback) => callback())
}

/** Prende o apaga la simulación sin señal. Al apagarla, sube lo pendiente como si volviera la red. */
export const simulateOffline = (value) => {
  const wasOnline = isOnline.value
  network.simulatedOffline = value
  if (!wasOnline && isOnline.value) listeners.forEach((callback) => callback())
}

/** El servidor respondió: hay conexión real. */
export const markReachable = () => {
  const wasOnline = isOnline.value
  network.reachable = true
  network.lastContactAt = new Date().toISOString()
  storageSet(CONTACT_KEY, network.lastContactAt)
  if (!wasOnline && isOnline.value) listeners.forEach((callback) => callback())
}

/** Timeout o error de red con el sistema "en línea": la señal no alcanza. */
export const markUnreachable = () => {
  network.reachable = false
}

let started = false

export async function watchNetwork() {
  if (started) return
  started = true
  if (Capacitor.isNativePlatform()) {
    const status = await Network.getStatus()
    setDevice(status.connected, status.connectionType)
    Network.addListener('networkStatusChange', (next) => setDevice(next.connected, next.connectionType))
    return
  }
  window.addEventListener('online', () => setDevice(true))
  window.addEventListener('offline', () => setDevice(false))
}

/** Un error de axios que significa "no hay conexión" (no llegó respuesta o se pasó el tiempo). */
export const isNetworkError = (error) => !error?.response && (error?.code === 'ECONNABORTED' || error?.code === 'ERR_NETWORK'
  || error?.code === 'ETIMEDOUT' || error?.message === 'Network Error' || error?.code === 'ERR_CANCELED' || !!error?.request)
