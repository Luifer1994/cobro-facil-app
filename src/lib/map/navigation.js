import { straightDistance } from '@/lib/geo'

/**
 * Navegación como Voy Pa Esa: hacia dónde mira el mapa (el camino unos metros adelante, no el vértice siguiente), la
 * posición pegada al camino (el GPS nunca cae justo sobre la calle) y cuánto falta a cada giro, medido recorriendo el
 * camino en el celular para que baje de forma continua aunque la ruta se pida cada ~11 m. Los caminos son [{ lat, lng }].
 */
const LOOKAHEAD_M = 30

export function nearestPathIndex(path, point) {
  if (!path?.length || !point) return null
  let best = 0
  let bestDistance = Infinity
  path.forEach((vertex, index) => {
    const distance = straightDistance(point, vertex)
    if (distance < bestDistance) { bestDistance = distance; best = index }
  })
  return best
}

/** El punto del camino unos metros por delante de `from`. */
export function pointAhead(path, from, lookahead = LOOKAHEAD_M) {
  if (!path || path.length < 2 || !from) return null
  let index = nearestPathIndex(path, from) ?? 0
  let travelled = 0
  while (index < path.length - 1 && travelled < lookahead) {
    travelled += straightDistance(path[index], path[index + 1])
    index += 1
  }
  return path[index]
}

/** Rumbo en grados (0 = norte) de `from` hacia `to`. */
export function bearingTo(from, to) {
  const rad = (deg) => (deg * Math.PI) / 180
  const dLng = rad(to.lng - from.lng)
  const lat1 = rad(from.lat)
  const lat2 = rad(to.lat)
  const y = Math.sin(dLng) * Math.cos(lat2)
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng)
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360
}

// A pocos metros la Tierra es plana: metros locales para proyectar la posición sobre cada tramo.
const toLocal = (point, origin) => {
  const k = Math.cos((origin.lat * Math.PI) / 180)
  return { x: (point.lng - origin.lng) * 111320 * k, y: (point.lat - origin.lat) * 110540 }
}

/** Dónde cae la posición sobre el camino: el tramo y qué fracción de él ya recorrió. */
export function snapToPath(path, point) {
  if (!path?.length || !point) return null
  if (path.length === 1) return { index: 0, fraction: 0 }
  let best = { index: 0, fraction: 0 }
  let bestDistance = Infinity
  for (let index = 0; index < path.length - 1; index += 1) {
    const origin = path[index]
    const end = toLocal(path[index + 1], origin)
    const target = toLocal(point, origin)
    const lengthSq = end.x ** 2 + end.y ** 2
    const fraction = lengthSq === 0 ? 0 : Math.min(1, Math.max(0, (target.x * end.x + target.y * end.y) / lengthSq))
    const distance = Math.hypot(target.x - end.x * fraction, target.y - end.y * fraction)
    if (distance < bestDistance) { bestDistance = distance; best = { index, fraction } }
  }
  return best
}

/** Metros por el camino desde la posición pegada hasta el vértice `targetIndex` (0 si ya lo pasó). */
export function distanceFromSnap(path, snap, targetIndex) {
  if (!path?.length || !snap || targetIndex == null) return null
  if (targetIndex <= snap.index) return 0
  let total = straightDistance(path[snap.index], path[snap.index + 1]) * (1 - snap.fraction)
  const last = Math.min(targetIndex, path.length - 1)
  for (let index = snap.index + 1; index < last; index += 1) total += straightDistance(path[index], path[index + 1])
  return total
}

const MODIFIERS = {
  left: { icon: 'icon-[solar--round-arrow-left-up-linear]', text: 'Gira a la izquierda' },
  right: { icon: 'icon-[solar--round-arrow-right-up-linear]', text: 'Gira a la derecha' },
  'slight left': { icon: 'icon-[solar--arrow-left-up-linear]', text: 'Mantente a la izquierda' },
  'slight right': { icon: 'icon-[solar--arrow-right-up-linear]', text: 'Mantente a la derecha' },
  'sharp left': { icon: 'icon-[solar--round-arrow-left-up-linear]', text: 'Giro cerrado a la izquierda' },
  'sharp right': { icon: 'icon-[solar--round-arrow-right-up-linear]', text: 'Giro cerrado a la derecha' },
  uturn: { icon: 'icon-[solar--undo-left-round-linear]', text: 'Da la vuelta' },
  straight: { icon: 'icon-[solar--arrow-up-linear]', text: 'Sigue derecho' },
}
const TYPES = {
  arrive: { icon: 'icon-[solar--flag-linear]', text: 'Llegas a la casa del cliente', arrive: true },
  roundabout: { icon: 'icon-[solar--restart-linear]', text: 'Toma la rotonda' },
  rotary: { icon: 'icon-[solar--restart-linear]', text: 'Toma la rotonda' },
}

const label = (meters) => (meters < 1000 ? `${Math.max(0, Math.round(meters / 10) * 10)} m` : `${(meters / 1000).toFixed(1).replace('.', ',')} km`)

/**
 * Las indicaciones de giro de una ruta (`{ path, maneuvers }` de streetRoute) desde `position`: ícono, frase
 * ("Gira a la derecha en la Calle 15") y cuánto falta. Las que ya quedaron atrás no se anuncian.
 */
export function upcomingTurns(route, position) {
  const list = route?.maneuvers ?? []
  const path = route?.path ?? []
  if (!list.length) return []
  const here = snapToPath(path, position)
  return list.flatMap((raw) => {
    const step = TYPES[raw.type] ?? MODIFIERS[raw.modifier] ?? MODIFIERS.straight
    const remaining = raw.location ? distanceFromSnap(path, here, nearestPathIndex(path, raw.location)) : null
    if (here && remaining === 0) return []
    const meters = Math.round(remaining ?? raw.distance)
    return [{ icon: step.icon, text: raw.street && !step.arrive ? `${step.text} en ${raw.street}` : step.text, meters, distance: label(meters) }]
  })
}
