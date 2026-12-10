import { computed, toValue } from 'vue'
import { useQuery } from '@tanstack/vue-query'

/** Un registro por id (ref o getter). Sin id no consulta: el mismo formulario sirve para crear. */
export const useDetailQuery = ({ queryKey, queryFn, id }) => {
  const query = useQuery({
    queryKey: computed(() => queryKey(toValue(id) ?? 'none')),
    queryFn: () => queryFn(toValue(id)),
    enabled: computed(() => Boolean(toValue(id))),
  })

  return { data: query.data, isLoading: query.isLoading, isError: query.isError }
}
