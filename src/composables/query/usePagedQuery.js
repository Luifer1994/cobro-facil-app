import { computed, toValue } from 'vue'
import { keepPreviousData, useQuery } from '@tanstack/vue-query'
import { toPage } from '@/lib/query'

/**
 * Listado paginado. `queryKey` es la fábrica del módulo (`userKeys.list`) y `params` los filtros
 * (reactive, ref o getter). Mientras llega la página nueva se ve la anterior; `page` ya viene
 * normalizada con toPage(): { items, page, lastPage, perPage, total }.
 */
export const usePagedQuery = ({ queryKey, queryFn, params = {}, enabled = true }) => {
  const query = useQuery({
    queryKey: computed(() => queryKey({ ...toValue(params) })),
    queryFn: () => queryFn({ ...toValue(params) }),
    placeholderData: keepPreviousData,
    select: toPage,
    enabled,
  })

  return {
    page: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    refetch: query.refetch,
  }
}
