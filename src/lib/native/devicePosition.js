import { Capacitor } from '@capacitor/core'
import { Geolocation } from '@capacitor/geolocation'
import { inPermissionTurn } from '@/lib/native/permissionTurn'

/**
 * La ubicación del dispositivo, igual en el celular y en la web.
 * En la app nativa va por @capacitor/geolocation: iOS y Android piden el permiso a nombre de "Cobro Fácil" (con el
 * texto de Info.plist / AndroidManifest). Con navigator.geolocation dentro del WebView, iOS mostraría
 * "localhost quiere usar tu ubicación". En la web, navigator.geolocation.
 * Las posiciones salen como { coords: { latitude, longitude, accuracy, speed, heading } } en los dos casos.
 */
const isNative = () => Capacitor.isNativePlatform()

const isLocationGranted = ({ location, coarseLocation }) => location === 'granted' || coarseLocation === 'granted'
let asking = null

/**
 * El permiso de ubicación en Android, en su turno (ver permissionTurn) y un solo cuadro aunque lo pidan varios a la vez.
 * En iOS no hace nada: el sistema ya pone los cuadros en fila y cada plugin pide el nivel que necesita.
 */
export async function ensureLocationPermission() {
  if (Capacitor.getPlatform() !== 'android') return
  asking ??= inPermissionTurn(async () => {
    if (!isLocationGranted(await Geolocation.checkPermissions())) await Geolocation.requestPermissions()
  }).catch(() => {}).finally(() => { asking = null }) // GPS apagado: el error sale al pedir la posición
  await asking
}

/** Una lectura. Resuelve la posición o rechaza (sin permiso, sin GPS, tiempo agotado). */
export function getDevicePosition({ enableHighAccuracy = true, timeout = 8000, maximumAge = 0 } = {}) {
  if (isNative()) return ensureLocationPermission().then(() => Geolocation.getCurrentPosition({ enableHighAccuracy, timeout, maximumAge }))
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Sin GPS'))
    navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy, timeout, maximumAge })
  })
}

/**
 * Sigue la posición. Devuelve una función para dejar de seguirla (se puede llamar aunque el seguimiento nativo aún
 * no haya arrancado).
 */
export function watchDevicePosition(onPosition, onError, { enableHighAccuracy = true } = {}) {
  if (isNative()) {
    let stopped = false
    const id = ensureLocationPermission().then(() => (stopped ? null : Geolocation.watchPosition({ enableHighAccuracy }, (position, error) => {
      if (stopped) return
      if (error) onError?.(error)
      else if (position) onPosition(position)
    }))).catch((error) => { onError?.(error); return null })
    return () => {
      stopped = true
      id.then((value) => value && Geolocation.clearWatch({ id: value })).catch(() => {})
    }
  }
  if (!navigator.geolocation) {
    onError?.(new Error('Sin GPS'))
    return () => {}
  }
  const id = navigator.geolocation.watchPosition(onPosition, onError, { enableHighAccuracy })
  return () => navigator.geolocation.clearWatch(id)
}
