import { useSaveMutation } from '@/composables/query'
import { useLocalSession } from '@/sync/composables'
import { saveClient } from '@/modules/clients/commands'

/** `update({ id, ...datos })`: se guarda en el celular y sube solo. Al guardar vuelve a la ficha del cliente. */
export const useUpdateClient = () => {
  const { db, session } = useLocalSession()
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: (data) => saveClient(db(), { ...data, editing: true }, session()),
    redirectTo: ({ id }) => ({ name: 'clients-show', params: { id } }),
  })
  return { update: mutate, isPending, errors }
}
