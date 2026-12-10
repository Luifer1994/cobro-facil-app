import { computed, ref } from 'vue'

/**
 * Estado de un listado para AppDataView: vista (tabla, tarjetas o lista), paginador en escritorio
 * y scroll infinito en celular (pide la página siguiente; usePagedQuery las va juntando).
 * `filters` es el reactive del composable de lista; `page` el resultado de usePagedQuery.
 */
export const useListState = (filters, page, { layout: initialLayout = 'list' } = {}) => {
  const layout = ref(initialLayout)
  const total = computed(() => page.value?.total ?? 0)
  const items = computed(() => page.value?.items ?? [])

  const pagination = computed(() => ({ page: filters.page, limit: filters.limit, total: total.value }))
  const setPage = (next) => { filters.page = next }

  const hasMore = computed(() => items.value.length < total.value && (page.value?.page ?? 1) < (page.value?.lastPage ?? 1))
  const loadMore = () => {
    if (!hasMore.value || filters.page !== page.value?.page) return
    filters.page += 1
  }

  return { layout, pagination, setPage, hasMore, loadMore, total }
}
