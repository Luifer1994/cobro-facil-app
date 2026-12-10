import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { toPage } from '@/lib/query'

/** Cuántos registros hay (tarjetas del inicio): pide una página de 1 y lee `total`. */
export const useCountQuery = ({ queryKey, queryFn, params = {}, enabled = true }) => {
  const request = { ...params, page: 1, limit: 1 }
  const query = useQuery({
    queryKey: queryKey({ ...request, count: true }),
    queryFn: () => queryFn(request),
    select: toPage,
    enabled,
  })

  return { total: computed(() => query.data.value?.total ?? 0), isLoading: query.isLoading }
}
