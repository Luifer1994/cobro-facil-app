/**
 * El mapa sin señal (portado de Voy Pa Esa). Todo lo que el mapa pide (calles, letras, íconos) pasa por una copia en el
 * celular: lo que ya se vio se vuelve a pintar sin conexión, y además se descarga por adelantado la zona de la ruta
 * (los clientes del día con un margen). No hay ninguna ciudad escrita aquí: se guarda la zona de cada ruta.
 */
export const MAP_STYLE_URL = import.meta.env.VITE_MAP_STYLE_URL || 'https://tiles.openfreemap.org/styles/liberty'

export const OFFLINE_MAP = {
  // Prefijo con el que el mapa pide sus recursos para que pasen por la copia.
  scheme: 'offline',
  database: 'cobro-facil-map',
  store: 'resources',

  // Tope de lo guardado (~150 MB con tiles vectoriales); al pasarlo se borra lo más viejo, de a `pruneBatch`.
  maxEntries: 6_000,
  pruneBatch: 1_000,

  // El estilo y la lista de fuentes cambian con el tiempo: primero la red (con tope de espera) y la copia si falla.
  // Lo demás no cambia: primero la copia, que además ahorra datos.
  networkFirst: ['Style', 'Source'],
  networkFirstTimeoutMs: 4_000,

  // Descarga por adelantado: del zoom "se ve el municipio" al más detallado que publica la fuente.
  minZoom: 9,
  maxZoom: 14,
  // Margen alrededor de cada cliente de la ruta.
  routeMarginKm: 1,
  maxTilesPerDownload: 1500,
  concurrency: 6,
}
