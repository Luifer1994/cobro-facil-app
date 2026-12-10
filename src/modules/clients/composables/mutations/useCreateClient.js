import { useSaveMutation } from '@/composables/query'
import { clientKeys } from '@/modules/clients/cache'
import { createClient } from '@/modules/clients/repositories'

export const useCreateClient = () => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: createClient,
    invalidate: clientKeys.all,
    redirectTo: { name: 'clients-list' },
  })
  return { create: mutate, isPending, errors }
}
