import { useSaveMutation } from '@/composables/query'
import { clientKeys } from '@/modules/clients/cache'
import { updateClient } from '@/modules/clients/repositories'

/** `update({ id, ...datos })`. Al guardar vuelve a la ficha del cliente. */
export const useUpdateClient = () => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: updateClient,
    invalidate: clientKeys.all,
    redirectTo: ({ id }) => ({ name: 'clients-show', params: { id } }),
  })
  return { update: mutate, isPending, errors }
}
