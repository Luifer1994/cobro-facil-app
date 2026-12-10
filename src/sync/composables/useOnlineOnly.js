import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { isOnline } from '@/sync/network'

/**
 * ¿La pantalla abierta necesita conexión y no la hay? Las rutas que funcionan sin señal declaran `meta.offline: true`;
 * las demás muestran "Necesitas conexión" en vez de cargar sin fin.
 */
export const useOnlineOnly = () => {
  const route = useRoute()
  const worksOffline = computed(() => route.matched.some((record) => record.meta.offline))
  return {
    online: isOnline,
    blocked: computed(() => !isOnline.value && !worksOffline.value),
  }
}
