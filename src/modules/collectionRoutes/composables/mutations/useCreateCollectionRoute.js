import { useSaveMutation } from '@/composables/query'
import { collectionRouteKeys } from '@/modules/collectionRoutes/cache'
import { createCollectionRoute } from '@/modules/collectionRoutes/repositories'

export const useCreateCollectionRoute = () => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: createCollectionRoute,
    invalidate: collectionRouteKeys.all,
    redirectTo: { name: 'routes-list' },
  })
  return { create: mutate, isPending, errors }
}
