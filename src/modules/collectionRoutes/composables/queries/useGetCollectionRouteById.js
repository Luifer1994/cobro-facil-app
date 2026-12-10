import { useDetailQuery } from '@/composables/query'
import { collectionRouteKeys } from '@/modules/collectionRoutes/cache'
import { getCollectionRouteById } from '@/modules/collectionRoutes/repositories'

export const useGetCollectionRouteById = (id) => {
  const { data, isLoading } = useDetailQuery({ queryKey: collectionRouteKeys.detail, queryFn: getCollectionRouteById, id })
  return { collectionRoute: data, isLoading }
}
