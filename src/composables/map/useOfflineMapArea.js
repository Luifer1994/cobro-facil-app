import { computed, toValue, watch } from 'vue'
import { OFFLINE_MAP } from '@/config/map'
import { downloadMapArea } from '@/lib/map'
import { isOnline } from '@/sync/network'

/**
 * Mientras estos puntos estén en pantalla (los clientes de la ruta), deja guardado en el celular el mapa que los rodea:
 * si después se va la señal, el mapa se sigue viendo. Solo vuelve a descargar cuando los puntos cambian de verdad
 * (~1 km) o vuelve la señal; corre en segundo plano y nunca falla la pantalla.
 * @param {import('vue').MaybeRefOrGetter<Array<{ lat: number, lng: number }|null>>} points
 */
export function useOfflineMapArea(points, marginKm = OFFLINE_MAP.routeMarginKm) {
  const area = computed(() => (toValue(points) ?? []).filter((point) => point?.lat != null && point?.lng != null))
  // Celdas de ~1 km sin repetir: solo se vuelve a bajar si la ruta pasa por una zona nueva.
  const key = computed(() => [...new Set(area.value.map((point) => `${Number(point.lat).toFixed(2)},${Number(point.lng).toFixed(2)}`))].sort().join('|'))

  watch([key, isOnline], ([current, online]) => {
    if (current && online) downloadMapArea(area.value.map((point) => ({ lat: Number(point.lat), lng: Number(point.lng) })), marginKm)
  }, { immediate: true })
}
