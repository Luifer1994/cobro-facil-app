import { onBeforeUnmount } from 'vue'
import { bearingTo, pointAhead } from '@/lib/map'

const NAV_PITCH = 55
const NAV_ZOOM = 17
const RECENTER_AFTER_MS = 7000
const NO_PADDING = { top: 0, bottom: 0, left: 0, right: 0 }

/**
 * La cámara al navegar (como Voy Pa Esa / Waze): sigue a `props.me`, inclinada y mirando hacia adelante por
 * `props.navPath`. Si la persona mueve el mapa la suelta y vuelve sola a los RECENTER_AFTER_MS.
 * @param {{ props: object, el: import('vue').Ref<HTMLElement|null>, activeMap: () => (object|null) }} options `activeMap`: el mapa si ya se puede mover.
 */
export function useMapCamera({ props, el, activeMap }) {
  let following = true
  let timer = null

  /** Hacia dónde mira: el camino unos metros adelante (si no hay camino, deja el rumbo actual). */
  const bearingAlong = (from) => {
    const ahead = pointAhead(props.navPath, from)
    return ahead ? bearingTo(from, ahead) : activeMap()?.getBearing() ?? 0
  }
  /** La persona queda abajo (se ve más camino adelante), por encima de la hoja en el celular. */
  const padding = () => {
    const height = el.value?.clientHeight ?? 600
    const bottom = window.innerWidth < 1024 ? Math.round(height * 0.2) : 0
    return { top: Math.round((height - bottom) * 0.45), bottom, left: 0, right: 0 }
  }
  /** Cada lectura del GPS la mueve sin tocar zoom ni inclinación (no le pelea a la persona lo que ajustó); `start` sí los pone. */
  const follow = (start = false) => {
    const map = activeMap()
    if (!map || !props.navigation || !props.me || !following) return
    map.easeTo({
      center: [props.me.lng, props.me.lat],
      bearing: bearingAlong(props.me),
      padding: padding(),
      ...(start ? { zoom: NAV_ZOOM, pitch: NAV_PITCH } : {}),
      duration: start ? 700 : 800,
    })
  }
  const recenter = () => {
    clearTimeout(timer)
    following = true
    follow(true)
  }
  /** Solo los gestos de la persona sueltan la cámara (lo que hacemos con easeTo no trae originalEvent). */
  const release = (event) => {
    if (!event.originalEvent || !props.navigation) return
    following = false
    clearTimeout(timer)
    timer = setTimeout(recenter, RECENTER_AFTER_MS)
  }
  /** Entra o sale del modo navegar. */
  const toggle = (on) => {
    if (on) return recenter()
    clearTimeout(timer)
    following = true
    activeMap()?.easeTo({ pitch: 0, bearing: 0, padding: NO_PADDING, duration: 600 })
  }

  onBeforeUnmount(() => clearTimeout(timer))

  return { bearingAlong, follow, recenter, release, toggle }
}
