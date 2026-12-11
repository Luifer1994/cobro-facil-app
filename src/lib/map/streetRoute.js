import { readStoredRoute, storeRoute } from '@/lib/map/offlineRoutes'

/**
 * El camino por las calles entre dos puntos (OSRM, el mismo servidor y variable que Voy Pa Esa: VITE_OSRM_URL).
 * Guarda en memoria los últimos tramos (moverse unos metros no vuelve a pedir) y en el celular la última ruta a cada
 * destino: si se va la señal, el camino sigue en pantalla. Sin ninguna de las dos, el mapa dibuja la línea recta.
 */
const BASE = (import.meta.env.VITE_OSRM_URL || 'https://router.project-osrm.org/route/v1/driving').replace(/\/$/, '')
const TIMEOUT = 6000
const cache = new Map()
const MAX_CACHE = 30

/** ~30 m: dentro de esa cuadrícula el tramo es el mismo. */
const cell = (point) => `${point.lat.toFixed(4)},${point.lng.toFixed(4)}`

/** Los próximos giros (como Voy Pa Esa): distancia acumulada desde el origen y dónde queda cada uno. */
const UPCOMING_COUNT = 8
function upcomingManeuvers(steps) {
  let remaining = 0
  return steps
    .slice(1, 1 + UPCOMING_COUNT)
    .map((step, index) => {
      remaining += steps[index].distance ?? 0
      if (!step?.maneuver) return null
      return {
        type: step.maneuver.type,
        modifier: step.maneuver.modifier ?? null,
        street: step.name || null,
        distance: remaining,
        location: step.maneuver.location ? { lat: step.maneuver.location[1], lng: step.maneuver.location[0] } : null,
      }
    })
    .filter(Boolean)
}

/** @returns {Promise<{ path: {lat,lng}[], meters: number, seconds: number, maneuvers: object[] } | null>} */
export async function streetRoute(from, to) {
  if (!from || !to) return null
  const key = `${cell(from)}>${cell(to)}`
  if (cache.has(key)) return cache.get(key)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT)
  try {
    const url = `${BASE}/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson&steps=true`
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) return readStoredRoute(to) ?? null
    const route = (await response.json()).routes?.[0]
    if (!route) return readStoredRoute(to) ?? null
    const steps = route.legs?.flatMap((leg) => leg.steps ?? []) ?? []
    const result = { path: route.geometry.coordinates.map(([lng, lat]) => ({ lat, lng })), meters: Math.round(route.distance), seconds: Math.round(route.duration), maneuvers: upcomingManeuvers(steps) }
    cache.set(key, result)
    if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value)
    storeRoute(to, result)
    return result
  } catch {
    // Sin señal o el servidor no contestó: la última ruta guardada a ese destino (o recto).
    return readStoredRoute(to) ?? null
  } finally {
    clearTimeout(timer)
  }
}

/** Minutos aproximados en moto por ciudad (~20 km/h) cuando no hay ruta de OSRM. */
export const etaSeconds = (meters) => Math.round((meters ?? 0) / (20_000 / 3600))
