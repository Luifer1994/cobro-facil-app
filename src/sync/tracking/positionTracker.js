import { reactive } from 'vue'
import { Capacitor, registerPlugin } from '@capacitor/core'
import { uuidv7 } from '@/sync/outbox'
import { ensureLocationPermission, getDevicePosition } from '@/lib/native'

/**
 * El rastro GPS del cobrador en horario de ruta. En el celular usa el plugin de ubicación en segundo plano (sigue con la
 * app cerrada; en Android con el aviso fijo "Ruta en curso"); en la web, watchPosition con la app abierta. Cada punto
 * se guarda primero en la base del celular (tabla `positions`) y sube en lotes con la sincronización: sin señal no se
 * pierde nada del recorrido.
 */
const BackgroundGeolocation = registerPlugin('BackgroundGeolocation')

/** Un punto nuevo cuando se movió esto o pasó este tiempo (aunque esté quieto): el mapa en vivo sabe que sigue ahí. */
export const TRACK_EVERY_METERS = 25
export const TRACK_EVERY_MS = 60_000
/** Una lectura más vieja que esto no sirve para marcar dónde hizo algo: se pide una nueva. */
const FRESH_FIX_MS = 60_000

export const tracking = reactive({ active: false, denied: false, lastFixAt: null })

let watcherId = null
let run = 0 // cada encendido y apagado: una respuesta tardía de un encendido viejo no deja otro rastreador prendido
let webWatchId = null
let last = null
let lastFix = null
let battery = null

const meters = (a, b) => {
  const rad = Math.PI / 180
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2
  return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

async function record(db, fix, { force = false } = {}) {
  if (!Number.isFinite(fix?.latitude) || !Number.isFinite(fix?.longitude)) return
  const point = { lat: fix.latitude, lng: fix.longitude, at: fix.time ?? Date.now() }
  lastFix = { ...fix, time: point.at }
  tracking.denied = false
  tracking.lastFixAt = new Date(point.at).toISOString()
  if (!force && last && meters(last, point) < TRACK_EVERY_METERS && point.at - last.at < TRACK_EVERY_MS) return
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
  const mine = ++run
  battery = await navigator.getBattery?.().catch(() => null)
  if (Capacitor.isNativePlatform()) {
    await ensureLocationPermission()
    if (mine !== run) return // salió o se acabó el horario mientras respondía el cuadro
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
  run++
  if (watcherId) await BackgroundGeolocation.removeWatcher({ id: watcherId }).catch(() => {})
  if (webWatchId !== null) navigator.geolocation.clearWatch(webWatchId)
  watcherId = null
  webWatchId = null
  last = null
}

/** Una lectura de una vez (cuando el rastreo no está prendido o la última es vieja). */
// En el celular va por el plugin nativo (el permiso sale a nombre de Cobro Fácil, no "localhost").
const currentFix = () => getDevicePosition({ enableHighAccuracy: true, timeout: 8_000, maximumAge: 30_000 })
  .then((result) => ({ latitude: result.coords.latitude, longitude: result.coords.longitude, accuracy: result.coords.accuracy, speed: result.coords.speed, heading: result.coords.heading, time: Date.now() }))
  .catch(() => null)

/**
 * Hizo algo en la calle (cobró, "no pagó", prestó, un gasto…): guarda dónde estaba en ese momento, aunque no se haya
 * movido (el mapa en vivo lo muestra donde hizo el cobro). Usa la última lectura si es reciente; si no, pide una.
 * Devuelve true si guardó un punto.
 */
export async function recordEvent(db) {
  const fix = lastFix && Date.now() - lastFix.time < FRESH_FIX_MS ? { ...lastFix, time: Date.now() } : await currentFix()
  if (!fix) return false
  await record(db, fix, { force: true })
  return true
}

/** Abre los ajustes del celular para dar el permiso de ubicación (si lo negó). */
export const openLocationSettings = () => (Capacitor.isNativePlatform() ? BackgroundGeolocation.openSettings() : null)
