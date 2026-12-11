import { MAP_HIDDEN_LAYERS, MAP_PLACE_LAYERS } from '@/config/map'

/** Apaga las capas que estorban (MAP_HIDDEN_LAYERS). Va cada vez que entra un estilo. */
export function declutterMapStyle(map) {
  for (const { id } of map?.getStyle()?.layers ?? []) {
    if (MAP_HIDDEN_LAYERS.some((prefix) => id.startsWith(prefix))) map.setLayoutProperty(id, 'visibility', 'none')
  }
}

/** Los lugares (tiendas, iglesias, colegios…) aparecen antes y con letra más grande. */
export function highlightMapPlaces(map) {
  for (const { id, maxzoom } of map?.getStyle()?.layers ?? []) {
    if (!id.startsWith(MAP_PLACE_LAYERS.prefix)) continue
    map.setLayerZoomRange(id, MAP_PLACE_LAYERS.minZoom, maxzoom ?? 24)
    map.setLayoutProperty(id, 'text-size', MAP_PLACE_LAYERS.textSize)
  }
}
