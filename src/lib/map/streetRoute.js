/**
 * El camino por las calles entre dos puntos (OSRM). Solo con señal: sin ella el mapa dibuja la línea recta. El servidor
 * se configura con VITE_ROUTING_URL (uno propio en producción; el de demostración de OSRM es para uso liviano).
 * Guarda en memoria los últimos tramos: moverse unos metros no vuelve a pedir.
 */
const BASE = (import.meta.env.VITE_ROUTING_URL || 'https://router.project-osrm.org').replace(/\/$/, '')
const TIMEOUT = 6000
const cache = new Map()
const MAX_CACHE = 30

/** ~30 m: dentro de esa cuadrícula el tramo es el mismo. */
const cell = (point) => `${point.lat.toFixed(4)},${point.lng.toFixed(4)}`

/** @returns {Promise<{ path: {lat,lng}[], meters: number, seconds: number } | null>} */
export async function streetRoute(from, to) {
  if (!from || !to) return null
  const key = `${cell(from)}>${cell(to)}`
  if (cache.has(key)) return cache.get(key)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT)
  try {
    const url = `${BASE}/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) return null
    const route = (await response.json()).routes?.[0]
    if (!route) return null
    const result = { path: route.geometry.coordinates.map(([lng, lat]) => ({ lat, lng })), meters: Math.round(route.distance), seconds: Math.round(route.duration) }
    cache.set(key, result)
    if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value)
    return result
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

/** Minutos aproximados en moto por ciudad (~20 km/h) cuando no hay ruta de OSRM. */
export const etaSeconds = (meters) => Math.round((meters ?? 0) / (20_000 / 3600))
