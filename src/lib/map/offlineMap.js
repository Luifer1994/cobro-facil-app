import { MAP_STYLE_DARK_URL, MAP_STYLE_URL, OFFLINE_MAP } from '@/config/map'
import { isStored, readStored, store } from '@/lib/map/offlineStore'

const PREFIX = `${OFFLINE_MAP.scheme}://`

/**
 * Para `transformRequest` del mapa: manda cada recurso (estilo, fuentes, tiles, letras, íconos)
 * por la copia del teléfono. Lo que no es http(s) —otros protocolos, como el de los lugares— se
 * deja pasar tal cual.
 */
export const offlineTransformRequest = (url, resourceType) =>
  /^https?:\/\//.test(url) ? { url: `${PREFIX}${resourceType ?? 'Unknown'}/${url}` } : { url }

function decode(buffer, type) {
  if (type === 'json') return JSON.parse(new TextDecoder().decode(buffer))
  if (type === 'string') return new TextDecoder().decode(buffer)

  return buffer
}

async function download(url, signal) {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`[mapa] ${response.status} ${url}`)

  const buffer = await response.arrayBuffer()
  // Sin esperar: guardar no debe demorar el dibujo.
  store(url, buffer)

  return buffer
}

/**
 * Trae un recurso del mapa. Lo que no cambia (tiles, letras, íconos) sale de la copia si está;
 * lo que sí (estilo, fuentes) intenta primero la red, con tope de espera, y cae a la copia.
 */
async function load(url, resourceType, signal) {
  if (OFFLINE_MAP.networkFirst.includes(resourceType)) {
    try {
      const patience = AbortSignal.timeout(OFFLINE_MAP.networkFirstTimeoutMs)

      return await download(url, signal ? AbortSignal.any([signal, patience]) : patience)
    } catch (error) {
      const stored = signal?.aborted ? undefined : await readStored(url)
      if (stored) return stored

      throw error
    }
  }

  return (await readStored(url)) ?? download(url, signal)
}

let registered = false

/**
 * Engancha la copia del celular en MapLibre. Lo llama AppMap con el MapLibre que ya cargó: así este archivo no arrastra
 * MapLibre a las pantallas que solo descargan la zona (Cobrar hoy). Se registra una vez; todos los mapas lo comparten.
 */
export function registerOfflineMap(maplibre) {
  if (registered) return
  registered = true
  maplibre.addProtocol(OFFLINE_MAP.scheme, async (request, abortController) => {
    const [, resourceType, url] = request.url.slice(PREFIX.length).match(/^([^/]+)\/(.*)$/)

    return { data: decode(await load(url, resourceType, abortController.signal), request.type) }
  })
}

/* ---------- descarga por adelantado ---------- */

const KM_PER_DEGREE = 111.32

function tileOf(lat, lng, zoom) {
  const scale = 2 ** zoom
  const radians = (lat * Math.PI) / 180

  return {
    x: Math.floor(((lng + 180) / 360) * scale),
    y: Math.floor(
      ((1 - Math.log(Math.tan(radians) + 1 / Math.cos(radians)) / Math.PI) / 2) * scale,
    ),
  }
}

/**
 * Los tiles alrededor de cada punto (con `marginKm` de margen), sin repetir. Con los puntos de una
 * ruta cubre el camino completo —también uno largo, fuera de la zona— sin bajar todo el
 * rectángulo que lo contiene.
 */
function tilesAround(points, marginKm, zoom) {
  const tiles = new Map()

  for (const point of points) {
    const latMargin = marginKm / KM_PER_DEGREE
    const lngMargin = marginKm / (KM_PER_DEGREE * Math.cos((point.lat * Math.PI) / 180))
    // El norte tiene la `y` menor: de la esquina noroeste a la sureste.
    const from = tileOf(point.lat + latMargin, point.lng - lngMargin, zoom)
    const to = tileOf(point.lat - latMargin, point.lng + lngMargin, zoom)

    for (let x = from.x; x <= to.x; x++) {
      for (let y = from.y; y <= to.y; y++) tiles.set(`${x}/${y}`, { x, y, z: zoom })
    }
  }

  return [...tiles.values()]
}

/** De dónde salen los tiles: lo dice el propio estilo del mapa, no la app. */
async function tileSources() {
  // Los dos estilos (claro y oscuro): sin señal el mapa se ve igual en el tema que tenga puesto.
  const styles = await Promise.all(
    [MAP_STYLE_URL, MAP_STYLE_DARK_URL].map(async (url) =>
      decode(await load(url, 'Style'), 'json'),
    ),
  )
  const byUrl = new Map()
  styles
    .flatMap((style) => Object.values(style.sources ?? {}))
    .filter((source) => source.type === 'vector' && /^https?:\/\//.test(source.url ?? ''))
    .forEach((source) => byUrl.set(source.url, source))
  const sources = [...byUrl.values()]

  return Promise.all(
    sources.map(async (source) => decode(await load(source.url, 'Source'), 'json')),
  )
}

const downloaded = new Set()

/**
 * Deja en el teléfono el mapa alrededor de unos puntos (los clientes de la ruta del día),
 * para que se vea aunque después no haya señal. Lo que ya está guardado no se vuelve a bajar.
 * Corre en segundo plano y nunca lanza: si no hay red ahora, no hace nada.
 *
 * @param {Array<{ lat: number, lng: number }>} points
 * @param {number} marginKm
 */
export async function downloadMapArea(points, marginKm = OFFLINE_MAP.routeMarginKm) {
  const valid = points.filter((point) => point?.lat != null && point?.lng != null)
  // Quien pidió ahorrar datos decide: nada se baja por adelantado.
  if (!valid.length || navigator.connection?.saveData) return

  try {
    const urls = []

    for (const source of await tileSources()) {
      const first = Math.max(OFFLINE_MAP.minZoom, source.minzoom ?? 0)
      const last = Math.min(OFFLINE_MAP.maxZoom, source.maxzoom ?? OFFLINE_MAP.maxZoom)

      for (let zoom = first; zoom <= last; zoom++) {
        for (const tile of tilesAround(valid, marginKm, zoom)) {
          urls.push(
            source.tiles[0].replace('{z}', tile.z).replace('{x}', tile.x).replace('{y}', tile.y),
          )
        }
      }
    }

    const pending = urls
      .filter((url) => !downloaded.has(url))
      .slice(0, OFFLINE_MAP.maxTilesPerDownload)

    const next = async () => {
      for (let url = pending.pop(); url; url = pending.pop()) {
        downloaded.add(url)
        // Un tile vacío (mar, campo sin datos) responde error: no es un fallo, se sigue.
        if (!(await isStored(url))) await download(url).catch(() => downloaded.delete(url))
      }
    }

    await Promise.all(Array.from({ length: OFFLINE_MAP.concurrency }, next))
  } catch {
    // Sin red o sin estilo guardado todavía: se intentará la próxima vez.
  }
}
