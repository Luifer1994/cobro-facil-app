import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { mapStyleFor } from '@/config/map'
import { FALLBACK_COORDS } from '@/composables/device'
import { useMapCamera } from '@/composables/map/useMapCamera'
import { useTheme } from '@/composables/ui'
import { bindPoints, declutterMapStyle, drawPoints, drawRoute, drawTrail, hidePoints, highlightMapPlaces, isVisited, meMarker, offlineTransformRequest, personMarker, registerOfflineMap, stopMarker } from '@/lib/map'

const GESTURES = ['dragstart', 'zoomstart', 'rotatestart', 'pitchstart']
const at = ({ lat, lng }) => [lng, lat]

/**
 * El mapa real (MapLibre) de AppMap: lo crea, dibuja lo que llega por `props` (ver AppMap) y mueve la cámara.
 * Todo lo que pide pasa por la copia del celular (lib/map/offlineMap): sin señal se sigue viendo.
 * @param {object} props Los de AppMap.
 * @param {(stop: object) => void} onStop Se tocó una parada, un cobrador o un punto.
 */
export function useMapCanvas(props, onStop) {
  const el = ref(null)
  const { isDark } = useTheme()
  let map = null
  let maplibre = null
  let ready = false
  let pointsBound = false
  let markers = []
  let resizeObserver = null
  const camera = useMapCamera({ props, el, activeMap: () => (ready ? map : null) })

  const mark = (element, position, options = {}) => {
    const label = element.getAttribute('aria-label')
    const marker = new maplibre.Marker({ element, ...options }).setLngLat(at(position)).addTo(map)
    // MapLibre le pone "Map marker" al agregarlo: se devuelve el nombre de verdad para el lector de pantalla.
    element.setAttribute('aria-label', label)
    return marker
  }
  const tappable = (element, stop) => {
    element.onclick = (event) => {
      event.stopPropagation()
      onStop(stop)
    }
    return element
  }

  const drawStop = (stop) => {
    const selected = stop.id === props.selected
    // Al cobrador se le ancla abajo: el punto del suelo queda exactamente en su posición.
    return stop.person
      ? mark(tappable(personMarker(stop, { selected }), stop), stop, { anchor: 'bottom', offset: [0, 5] })
      : mark(tappable(stopMarker(stop, { selected, arrived: stop.id === props.arrived }), stop), stop)
  }
  const drawMe = () => (props.navigation
    ? mark(meMarker(true), props.me, { rotationAlignment: 'map', pitchAlignment: 'map' }).setRotation(camera.bearingAlong(props.me))
    : mark(meMarker(), props.me))

  const drawAllPoints = () => {
    if (!props.points) return hidePoints(map)
    drawPoints(map, props.points, { cluster: props.cluster, selected: props.selectedPoint })
    if (pointsBound) return
    pointsBound = true
    bindPoints(map, (id) => onStop({ id }))
  }

  const draw = () => {
    if (!ready) return
    drawAllPoints()
    markers.forEach((marker) => marker.remove())
    markers = props.stops.map(drawStop)
    if (props.me) markers.push(drawMe())
    drawTrail(map, props.trail ?? [])
    drawRoute(map, props.line ?? (props.route ? [props.me, ...props.stops.filter((stop) => !isVisited(stop.estado))].filter(Boolean) : []))
  }

  const fitAll = () => {
    const points = [props.me, ...props.stops, ...(props.points ?? [])].filter(Boolean)
    if (points.length < 2) return
    const bounds = points.reduce((box, point) => box.extend(at(point)), new maplibre.LngLatBounds(at(points[0]), at(points[0])))
    map.fitBounds(bounds, { padding: 60, maxZoom: props.zoom, duration: 0 })
  }
  const selectedStop = () => props.stops.find((stop) => stop.id === props.selected)
  const flyTo = (point) => map.flyTo({ center: at(point), zoom: Math.max(map.getZoom(), props.zoom) })

  onMounted(async () => {
    maplibre = (await import('maplibre-gl')).default
    // Si la pantalla se cerró mientras cargaba MapLibre, no hay dónde dibujar.
    if (!el.value) return
    registerOfflineMap(maplibre)
    const first = selectedStop() ?? props.me ?? props.stops[0] ?? props.points?.[0] ?? FALLBACK_COORDS
    map = new maplibre.Map({ container: el.value, style: mapStyleFor(isDark.value), transformRequest: offlineTransformRequest, center: at(first), zoom: props.zoom, attributionControl: { compact: true } })
    let fitted = false
    // Cada vez que entra un estilo (al abrir y al cambiar entre claro y oscuro) se limpia y se vuelve a dibujar lo
    // nuestro: cambiar de estilo borra la línea de la ruta.
    map.on('style.load', () => {
      declutterMapStyle(map)
      highlightMapPlaces(map)
      ready = true
      draw()
      camera.follow(true)
      if (!fitted && props.fit && props.selected === null) fitAll()
      fitted = true
    })
    GESTURES.forEach((type) => map.on(type, camera.release))
    // El contenedor puede crecer después de montar (tarjeta, hoja que abre): sin esto el mapa queda recortado.
    resizeObserver = new ResizeObserver(() => map?.resize())
    resizeObserver.observe(el.value)
  })
  onBeforeUnmount(() => {
    ready = false
    resizeObserver?.disconnect()
    map?.remove()
    map = null
  })

  watch(() => [props.stops, props.me, props.selected, props.line, props.trail, props.arrived, props.points, props.selectedPoint, props.navigation, props.navPath], draw, { deep: true })
  watch(() => props.selected, () => {
    const stop = selectedStop()
    if (ready && props.followSelected && stop) flyTo(stop)
  })
  watch(() => props.focus, (point) => {
    if (!point || !map) return
    if (props.navigation) camera.recenter()
    else flyTo(point)
  })
  watch(() => props.me, () => camera.follow())
  watch(() => props.navigation, camera.toggle)
  // Claro ↔ oscuro: se cambia el estilo del mapa (no se invierte el dibujo).
  watch(isDark, (dark) => {
    if (!map) return
    ready = false
    map.setStyle(mapStyleFor(dark), { diff: false })
  })

  return { el }
}
