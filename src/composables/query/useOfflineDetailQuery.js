import { computed, toValue } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useLocalQuery } from '@/sync/composables'
import { isOnline } from '@/sync/network'

/**
 * Un registro por id, primero del celular (al instante, con lo que aún no sube y sin señal) y, si no está (otra ruta,
 * muy viejo) y hay conexión, del API.
 */
export const useOfflineDetailQuery = ({ queryKey, queryFn, localQuery, id }) => {
  const local = useLocalQuery((db, args) => (args.id ? localQuery(db, args.id) : null), () => ({ id: toValue(id) }))
  const remote = useQuery({
    queryKey: computed(() => queryKey(toValue(id) ?? 'none')),
    queryFn: () => queryFn(toValue(id)),
    enabled: computed(() => Boolean(toValue(id)) && !local.isLoading.value && !local.data.value && isOnline.value),
  })
  return {
    data: computed(() => local.data.value ?? remote.data.value ?? null),
    isLoading: computed(() => Boolean(toValue(id)) && (local.isLoading.value || (!local.data.value && isOnline.value && remote.isLoading.value))),
    fromDevice: computed(() => !!local.data.value),
  }
}
