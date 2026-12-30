// Capas propias sobre el mapa real: recorridos y muchos puntos agrupados en burbujas. Si la fuente ya existe solo cambia
// sus datos; al cambiar de estilo (claro u oscuro) el mapa las borra y se vuelven a crear.
import { themeToken } from '@/lib/map/mapMarkers'

const POINT_LAYERS = ['points-cluster', 'points-count', 'points-dot', 'points-selected']
const PENDING = ['pending', 'al-dia', 'atrasado', 'mora']
const ROUNDED = { 'line-join': 'round', 'line-cap': 'round' }

/** Crea la fuente con sus capas la primera vez y después solo actualiza los datos. */
function upsert(map, id, data, { source = {}, layers }) {
  const current = map.getSource(id)
  if (current) return current.setData(data)
  map.addSource(id, { type: 'geojson', data, ...source })
  layers().forEach((layer) => map.addLayer({ source: id, ...layer }))
}

const lineOf = (points) => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: points.map((point) => [point.lng, point.lat]) } })

/** El resto del recorrido, tenue. */
export function drawTrail(map, points) {
  upsert(map, 'trail', lineOf(points), {
    layers: () => [{ id: 'trail', type: 'line', paint: { 'line-color': themeToken('--map-route'), 'line-width': 2.5, 'line-opacity': 0.35 }, layout: ROUNDED }],
  })
}

/** El recorrido, como en el diseño: trazo esmeralda y encima una raya punteada clara que marca el sentido. */
export function drawRoute(map, points) {
  upsert(map, 'route', lineOf(points), {
    layers: () => [
      { id: 'route', type: 'line', paint: { 'line-color': themeToken('--map-route'), 'line-width': 7, 'line-opacity': 0.9 }, layout: ROUNDED },
      { id: 'route-dash', type: 'line', paint: { 'line-color': themeToken('--map-route-casing') || '#fff', 'line-width': 2, 'line-dasharray': [1, 6] }, layout: ROUNDED },
    ],
  })
}

// Un punto sin coordenadas (cliente sin pin) no se dibuja: MapLibre se queja de "found null".
const hasPlace = ({ lat, lng }) => lat !== null && lng !== null && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng))

const pointLayers = () => {
  const card = themeToken('--card') || '#ffffff'
  const grouped = ['has', 'point_count']
  return [
    // Burbuja: verde si aún hay pendientes en la zona, gris si ya se visitaron todos; más grande con más casas.
    {
      id: 'points-cluster', type: 'circle', filter: grouped,
      paint: {
        'circle-color': ['case', ['>', ['get', 'pending'], 0], themeToken('--primary'), themeToken('--map-done')],
        'circle-radius': ['step', ['get', 'point_count'], 15, 10, 19, 50, 24, 200, 30],
        'circle-stroke-width': 3, 'circle-stroke-color': card, 'circle-opacity': 0.92,
      },
    },
    {
      id: 'points-count', type: 'symbol', filter: grouped,
      layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-font': ['Noto Sans Bold'], 'text-size': 12, 'text-allow-overlap': true },
      paint: { 'text-color': '#ffffff' },
    },
    {
      id: 'points-dot', type: 'circle', filter: ['!', grouped],
      paint: { 'circle-color': ['get', 'color'], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, 3.5, 15, 6.5], 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 11, 1, 15, 2], 'circle-stroke-color': card },
    },
    {
      id: 'points-selected', type: 'circle', filter: ['==', ['get', 'id'], ''],
      paint: { 'circle-color': ['get', 'color'], 'circle-radius': 10, 'circle-stroke-width': 4, 'circle-stroke-color': themeToken('--foreground') || '#000' },
    },
  ]
}

/** Muchos puntos dentro del mapa (las casas de los clientes). Con `cluster` se agrupan en burbujas con el número de puntos. */
export function drawPoints(map, points, { cluster = true, selected = null } = {}) {
  const features = points.filter(hasPlace).map((point) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [Number(point.lng), Number(point.lat)] },
    properties: { id: point.id, color: themeToken(point.color) || point.color || themeToken('--primary'), pending: PENDING.includes(point.kind) ? 1 : 0 },
  }))
  upsert(map, 'points', { type: 'FeatureCollection', features }, {
    source: cluster ? { cluster: true, clusterRadius: 42, clusterMaxZoom: 15, clusterProperties: { pending: ['+', ['get', 'pending']] } } : {},
    layers: pointLayers,
  })
  map.setFilter('points-selected', ['all', ['!', ['has', 'point_count']], ['==', ['get', 'id'], selected ?? '']])
}

export const hidePoints = (map) => POINT_LAYERS.forEach((layer) => map.getLayer(layer) && map.setLayoutProperty(layer, 'visibility', 'none'))

/** Al tocar una burbuja el mapa se acerca; al tocar un punto, `onPick(id)`. Se llama una sola vez por mapa. */
export function bindPoints(map, onPick) {
  map.on('click', 'points-cluster', async (event) => {
    const feature = event.features?.[0]
    if (!feature) return
    const zoom = await map.getSource('points').getClusterExpansionZoom(feature.properties.cluster_id)
    map.easeTo({ center: feature.geometry.coordinates, zoom })
  })
  map.on('click', 'points-dot', (event) => {
    const feature = event.features?.[0]
    if (feature) onPick(feature.properties.id)
  });
  ['points-cluster', 'points-dot'].forEach((layer) => {
    map.on('mouseenter', layer, () => { map.getCanvas().style.cursor = 'pointer' })
    map.on('mouseleave', layer, () => { map.getCanvas().style.cursor = '' })
  })
}
