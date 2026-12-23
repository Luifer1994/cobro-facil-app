/**
 * La última ruta calculada hacia cada destino, guardada en el teléfono. Si se va la señal (o se
 * cierra la app y se abre sin señal) el camino y los giros siguen en pantalla, aunque OSRM no
 * conteste. Se guardan pocas (las últimas) y se borran al cerrar sesión.
 */
const KEY = 'cf:offline-routes'
const MAX_ROUTES = 6
/** El recorrido por las calles de la ruta completa (streetRoute.js). */
export const VIA_STORE = 'cf:via-routes'

const keyOf = ({ lat, lng }) => `${lat.toFixed(4)},${lng.toFixed(4)}`

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {}
  } catch {
    return {}
  }
}

export function storeRoute(destination, route) {
  if (destination?.lat == null || !route?.path?.length) return

  try {
    const all = readAll()
    all[keyOf(destination)] = { ...route, savedAt: Date.now() }

    const kept = Object.entries(all)
      .sort(([, a], [, b]) => b.savedAt - a.savedAt)
      .slice(0, MAX_ROUTES)

    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(kept)))
  } catch {
    // Sin espacio o sin permiso: la ruta solo no queda guardada.
  }
}

export const readStoredRoute = (destination) =>
  destination?.lat == null ? undefined : readAll()[keyOf(destination)]

export function clearStoredRoutes() {
  try {
    localStorage.removeItem(KEY)
    localStorage.removeItem(VIA_STORE)
  } catch {
    // Nada que borrar.
  }
}
