import { useSaveMutation } from '@/composables/query'
import { clientKeys } from '@/modules/clients/cache'
import { createClient } from '@/modules/clients/repositories'

/** `redirectTo` puede ser una ruta o una función `(variables, cliente)`; por defecto vuelve al listado. `null` + `onSaved` se queda. */
export const useCreateClient = ({ redirectTo = { name: 'clients-list' }, onSaved } = {}) => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: createClient,
    invalidate: clientKeys.all,
    redirectTo,
    onSaved,
  })
  return { create: mutate, isPending, errors }
}
