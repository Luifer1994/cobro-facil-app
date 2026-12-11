import { computed, onScopeDispose, ref } from 'vue'
import { useRoute } from 'vue-router'
import { OFFLINE_GRACE_HOURS, graceExpired, isOnline } from '@/sync/network'

/**
 * ¿La pantalla abierta necesita conexión y no la hay? Las rutas que funcionan sin señal declaran `meta.offline: true`;
 * las demás muestran "Necesitas conexión" en vez de cargar sin fin.
 */
export const useOnlineOnly = () => {
  const route = useRoute()
  const worksOffline = computed(() => route.matched.some((record) => record.meta.offline))
  const now = ref(Date.now())
  const timer = setInterval(() => { now.value = Date.now() }, 60_000)
  onScopeDispose(() => clearInterval(timer))
  return {
    online: isOnline,
    blocked: computed(() => !isOnline.value && !worksOffline.value),
    // Más de 72 h sin hablar con el servidor: se pide conectarse para seguir (lo guardado no se borra).
    expired: computed(() => graceExpired(now.value)),
    graceHours: OFFLINE_GRACE_HOURS,
  }
}
