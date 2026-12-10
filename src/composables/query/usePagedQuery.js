import { computed, shallowRef, toValue, watch } from 'vue'
import { keepPreviousData, useQuery } from '@tanstack/vue-query'
import { toPage } from '@/lib/query'
import { useIsMobile } from '@/composables/ui'

const withoutPage = (params) => JSON.stringify({ ...params, page: undefined })

/**
 * Listado paginado. `queryKey` es la fábrica del módulo (`userKeys.list`) y `params` los filtros
 * (reactive, ref o getter). Mientras llega la página nueva se ve la anterior; `page` ya viene
 * normalizada con toPage(): { items, page, lastPage, perPage, total }.
 * En celular (scroll infinito) las páginas se acumulan: `page.items` trae de la 1 a la actual. Cambiar un
 * filtro o la búsqueda vuelve a empezar.
 */
export const usePagedQuery = ({ queryKey, queryFn, params = {}, enabled = true }) => {
  const isMobile = useIsMobile()
  const query = useQuery({
    queryKey: computed(() => queryKey({ ...toValue(params) })),
    queryFn: () => queryFn({ ...toValue(params) }),
    placeholderData: keepPreviousData,
    select: toPage,
    enabled,
  })

  const loaded = shallowRef({ key: '', pages: {} })
  watch(query.data, (current) => {
    if (!current || query.isPlaceholderData.value) return
    const key = withoutPage(toValue(params))
    const pages = loaded.value.key === key ? loaded.value.pages : {}
    loaded.value = { key, pages: { ...pages, [current.page]: current.items } }
  }, { immediate: true })

  const page = computed(() => {
    const current = query.data.value
    if (!current || !isMobile.value || current.page <= 1 || loaded.value.key !== withoutPage(toValue(params))) return current
    const items = []
    for (let number = 1; number <= current.page; number += 1) items.push(...(loaded.value.pages[number] ?? []))
    return { ...current, items }
  })

  return {
    page,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    refetch: query.refetch,
  }
}
