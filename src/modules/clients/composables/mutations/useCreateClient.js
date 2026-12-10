import { useSaveMutation } from '@/composables/query'
import { clientKeys } from '@/modules/clients/cache'
import { createClient } from '@/modules/clients/repositories'

/** `redirectTo` puede ser una ruta o una función `(variables, cliente)`; por defecto vuelve al listado. */
export const useCreateClient = ({ redirectTo = { name: 'clients-list' } } = {}) => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: createClient,
    invalidate: clientKeys.all,
    redirectTo,
  })
  return { create: mutate, isPending, errors }
}
