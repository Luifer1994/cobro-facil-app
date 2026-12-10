import { computed, toValue, watch } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { getMeta, localDb, setMeta } from '@/sync/db'
import { isOnline } from '@/sync/network'
import { useLocalQuery } from '@/sync/composables/useLocalQuery'

/**
 * Una respuesta del API que también tiene que verse sin señal (p. ej. las reglas para prestar): con conexión la pide y
 * la guarda en el celular; sin conexión devuelve la última guardada. `key` (getter) separa por ruta o registro.
 */
export const useCachedQuery = ({ key, queryFn, enabled = true, staleTime = 0 }) => {
  const metaKey = computed(() => `cache:${JSON.stringify(toValue(key))}`)
  const remote = useQuery({
    queryKey: computed(() => ['cached', ...[].concat(toValue(key))]),
    queryFn,
    enabled: computed(() => toValue(enabled) && isOnline.value),
    staleTime,
  })
  watch(remote.data, (value) => {
    if (value === undefined || !localDb.value) return
    // Vue Query entrega objetos reactivos (proxies) que IndexedDB no puede guardar: se guarda una copia plana (es JSON del API).
    setMeta(localDb.value, metaKey.value, { value: JSON.parse(JSON.stringify(value)), at: new Date().toISOString() })
      .catch((error) => console.error('[cache]', error))
  }, { immediate: true })
  const cached = useLocalQuery((db, args) => getMeta(db, args.key), () => ({ key: metaKey.value }))
  return {
    data: computed(() => remote.data.value ?? cached.data.value?.value),
    savedAt: computed(() => cached.data.value?.at ?? null),
    fromCache: computed(() => remote.data.value === undefined && !!cached.data.value),
    isLoading: computed(() => (remote.data.value === undefined && cached.isLoading.value) || (isOnline.value && toValue(enabled) && remote.isLoading.value && !cached.data.value)),
  }
}
