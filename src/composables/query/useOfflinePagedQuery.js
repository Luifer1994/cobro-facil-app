import { computed, toValue } from 'vue'
import { usePagedQuery } from '@/composables/query/usePagedQuery'
import { useLocalQuery } from '@/sync/composables'
import { isOnline } from '@/sync/network'
import { toPage } from '@/lib/query'

/**
 * Listado paginado que funciona sin señal: con conexión pide al API (completo y fresco); sin conexión, o con señal que
 * no alcanza, lee la base del celular con `localQuery(db, params)` (misma forma paginada, con lo que aún no sube).
 * Devuelve lo mismo que usePagedQuery más `offline` (la lista sale del celular).
 */
export const useOfflinePagedQuery = ({ queryKey, queryFn, localQuery, params = {}, enabled = true }) => {
  const remote = usePagedQuery({ queryKey, queryFn, params, enabled: computed(() => toValue(enabled) && isOnline.value) })
  const local = useLocalQuery((db, args) => (args.offline ? localQuery(db, args.params) : null), () => ({ offline: !isOnline.value && toValue(enabled), params: { ...toValue(params) } }))
  const offline = computed(() => !isOnline.value)
  return {
    page: computed(() => (offline.value ? (local.data.value ? toPage(local.data.value) : undefined) : remote.page.value)),
    isLoading: computed(() => (offline.value ? local.isLoading.value : remote.isLoading.value)),
    isFetching: computed(() => (offline.value ? false : remote.isFetching.value)),
    isError: computed(() => (offline.value ? !!local.error.value : remote.isError.value)),
    refetch: remote.refetch,
    offline,
  }
}
