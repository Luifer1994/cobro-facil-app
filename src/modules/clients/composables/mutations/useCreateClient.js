import { useSaveMutation } from '@/composables/query'
import { useLocalSession } from '@/sync/composables'
import { uuidv7 } from '@/sync/outbox'
import { saveClient } from '@/modules/clients/commands'

/**
 * Registra el cliente en el celular (sube solo con sus fotos, con o sin señal). `redirectTo` puede ser una ruta o una
 * función `(variables, cliente)`; por defecto vuelve al listado. `null` + `onSaved` se queda (registrar desde un crédito).
 */
export const useCreateClient = ({ redirectTo = { name: 'clients-list' }, onSaved } = {}) => {
  const { db, session } = useLocalSession()
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: (data) => saveClient(db(), { ...data, id: data.id ?? uuidv7() }, session()),
    redirectTo,
    onSaved,
  })
  return { create: mutate, isPending, errors }
}
