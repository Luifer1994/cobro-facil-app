import { useSaveMutation } from '@/composables/query'
import { collectionRouteKeys } from '@/modules/collectionRoutes/cache'
import { updateCollectionRoute } from '@/modules/collectionRoutes/repositories'

/** `update({ id, ...datos })`. */
export const useUpdateCollectionRoute = () => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: updateCollectionRoute,
    invalidate: collectionRouteKeys.all,
    redirectTo: { name: 'routes-list' },
  })
  return { update: mutate, isPending, errors }
}
