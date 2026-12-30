import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { mapStyleFor } from '@/config/map'
import { FALLBACK_COORDS, useCurrentPosition } from '@/composables/device'
import { themeToken } from '@/lib/map'

const FAR_ZOOM = 13
const round = (value) => Math.round(value * 1e7) / 1e7

/**
 * El pin de la casa del cliente (AppLocationPicker): se toca el mapa, se arrastra o se usa el GPS del celular.
 * @param {import('vue').Ref<{ lat: number, lng: number, accuracy: number|null }|null>} model
 * @param {{ readonly: boolean, zoom: number }} props
 */
export function useLocationPicker(model, props) {
  const { position, denied, locate } = useCurrentPosition({ immediate: false })
  const el = ref(null)
  const locating = ref(false)
  let map = null
  let marker = null
  let maplibre = null

  // La precisión solo viene del GPS: si el pin se mueve a mano queda null.
  const place = ({ lat, lng, accuracy = null }) => { model.value = { lat: round(lat), lng: round(lng), accuracy } }

  const drawPin = () => {
    if (!map) return
    if (!model.value) {
      marker?.remove()
      marker = null
      return
    }
    const lngLat = [model.value.lng, model.value.lat]
    if (marker) return marker.setLngLat(lngLat)
    marker = new maplibre.Marker({ color: themeToken('--primary'), draggable: !props.readonly }).setLngLat(lngLat).addTo(map)
    marker.on('dragend', () => place(marker.getLngLat()))
  }
  const useGps = () => {
    locating.value = true
    locate()
  }

  watch(position, (value) => {
    if (!locating.value || !value) return
    locating.value = false
    if (denied.value) return
    place(value)
    map?.flyTo({ center: [value.lng, value.lat], zoom: props.zoom })
  })
  watch(model, drawPin, { deep: true })

  onMounted(async () => {
    maplibre = (await import('maplibre-gl')).default
    // Se cerró la pantalla mientras cargaba el mapa.
    if (!el.value) return
    const center = model.value ?? FALLBACK_COORDS
    map = new maplibre.Map({
      container: el.value,
      style: mapStyleFor(false),
      center: [center.lng, center.lat],
      zoom: model.value ? props.zoom : FAR_ZOOM,
      interactive: !props.readonly,
      attributionControl: { compact: true },
    })
    map.on('load', drawPin)
    if (!props.readonly) map.on('click', (event) => place(event.lngLat))
  })
  onBeforeUnmount(() => {
    map?.remove()
    map = null
  })

  return { el, locating, denied, useGps }
}
