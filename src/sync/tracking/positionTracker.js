import { reactive } from 'vue'
import { Capacitor, registerPlugin } from '@capacitor/core'
import { uuidv7 } from '@/sync/outbox'

/**
 * El rastro GPS del cobrador en horario de ruta. En el celular usa el plugin de ubicación en segundo plano (sigue con la
 * app cerrada; en Android con el aviso fijo "Ruta en curso"); en la web, watchPosition con la app abierta. Cada punto
 * se guarda primero en la base del celular (tabla `positions`) y sube en lotes con la sincronización: sin señal no se
 * pierde nada del recorrido.
 */
const BackgroundGeolocation = registerPlugin('BackgroundGeolocation')

/** Un punto nuevo cuando se movió esto o pasó este tiempo (el resto es ruido y batería). */
export const TRACK_EVERY_METERS = 25
export const TRACK_EVERY_MS = 2 * 60_000

export const tracking = reactive({ active: false, denied: false, lastFixAt: null })

let watcherId = null
let webWatchId = null
let last = null
let battery = null

const meters = (a, b) => {
  const rad = Math.PI / 180
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2
  return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

async function record(db, fix) {
  if (!Number.isFinite(fix?.latitude) || !Number.isFinite(fix?.longitude)) return
  const point = { lat: fix.latitude, lng: fix.longitude, at: fix.time ?? Date.now() }
  tracking.denied = false
  tracking.lastFixAt = new Date(point.at).toISOString()
  if (last && meters(last, point) < TRACK_EVERY_METERS && point.at - last.at < TRACK_EVERY_MS) return
  last = point
  await db.positions.add({
    id: uuidv7(),
    latitude: fix.latitude,
    longitude: fix.longitude,
    accuracy: fix.accuracy ?? null,
    speed: fix.speed ?? null,
    heading: fix.bearing ?? fix.heading ?? null,
    battery: battery?.level ?? null,
    recorded_at: new Date(point.at).toISOString(),
  })
}

export async function startTracking(db) {
  if (tracking.active) return
  tracking.active = true
  battery = await navigator.getBattery?.().catch(() => null)
  if (Capacitor.isNativePlatform()) {
    watcherId = await BackgroundGeolocation.addWatcher({
      backgroundTitle: 'Ruta en curso',
      backgroundMessage: 'Cobro Fácil comparte tu ubicación con tu negocio durante el horario de ruta.',
      requestPermissions: true,
      stale: false,
      distanceFilter: 20,
    }, (location, error) => {
      if (error) {
        if (error.code === 'NOT_AUTHORIZED') tracking.denied = true
        return
      }
      if (location) record(db, location)
    })
    return
  }
  if (!navigator.geolocation) return
  webWatchId = navigator.geolocation.watchPosition(
    // GeolocationCoordinates tiene los campos en el prototipo: copiarlos uno por uno (un spread queda vacío).
    (result) => record(db, {
      latitude: result.coords.latitude,
      longitude: result.coords.longitude,
      accuracy: result.coords.accuracy,
      speed: result.coords.speed,
      heading: result.coords.heading,
      time: result.timestamp,
    }),
    (error) => { if (error.code === 1) tracking.denied = true },
    { enableHighAccuracy: true, maximumAge: 15_000 },
  )
}

export async function stopTracking() {
  if (!tracking.active) return
  tracking.active = false
  if (watcherId) await BackgroundGeolocation.removeWatcher({ id: watcherId }).catch(() => {})
  if (webWatchId !== null) navigator.geolocation.clearWatch(webWatchId)
  watcherId = null
  webWatchId = null
  last = null
}

/** Abre los ajustes del celular para dar el permiso de ubicación (si lo negó). */
export const openLocationSettings = () => (Capacitor.isNativePlatform() ? BackgroundGeolocation.openSettings() : null)
