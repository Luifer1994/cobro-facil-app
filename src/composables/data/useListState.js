import { computed, ref } from 'vue'

const MAX_LIMIT = 50

/**
 * Estado de un listado para AppDataView: vista (tabla, tarjetas o lista), paginador en escritorio
 * y "cargar más" en celular. `filters` es el reactive del composable de lista; `page` el resultado de toPage().
 */
export const useListState = (filters, page, { layout: initialLayout = 'table', step = 10 } = {}) => {
  const layout = ref(initialLayout)
  const total = computed(() => page.value?.total ?? 0)
  const items = computed(() => page.value?.items ?? [])

  const pagination = computed(() => ({ page: filters.page, limit: filters.limit, total: total.value }))
  const setPage = (next) => { filters.page = next }

  const hasMore = computed(() => items.value.length < total.value && filters.limit < MAX_LIMIT)
  const loadMore = () => {
    if (!hasMore.value) return
    filters.page = 1
    filters.limit = Math.min(MAX_LIMIT, filters.limit + step)
  }

  return { layout, pagination, setPage, hasMore, loadMore, total }
}
