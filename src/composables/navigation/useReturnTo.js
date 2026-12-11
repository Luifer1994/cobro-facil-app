import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { safeReturnPath } from '@/lib/utils'

/**
 * "Volver a donde estaba": las pantallas que se abren desde otra llevan `?from=/ruta/de/origen`. La flecha de la
 * barra, cancelar y lo que pasa después de guardar (el recibo, el "no pagó", el crédito nuevo) vuelven ahí: si el
 * cobrador venía de su ruta en el mapa, vuelve al mapa con la siguiente parada.
 * `from`: el origen (solo rutas internas) · `withFrom(destino)`: el destino con esta pantalla como origen.
 */
export const useReturnTo = () => {
  const route = useRoute()
  const from = computed(() => safeReturnPath(route.query.from))
  return {
    from,
    withFrom: (location, origin = null) => ({ ...location, query: { ...(location.query ?? {}), from: origin ?? route.fullPath } }),
  }
}
