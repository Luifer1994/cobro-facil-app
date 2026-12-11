import { useSaveMutation } from '@/composables/query'
import { sync } from '@/sync/engine'
import { useLocalSession } from '@/sync/composables'
import { saveOwnPaymentMethod } from '@/modules/paymentMethods/repositories'

/**
 * Guarda una cuenta personal (necesita señal). Lo que devuelve el servidor se pone de una en el celular (para verla y
 * usarla sin esperar) y luego la sincronización la deja igual al servidor. `onSaved(cuenta)`.
 */
export const useSaveOwnPaymentMethod = ({ onSaved } = {}) => {
  const { db } = useLocalSession()
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: saveOwnPaymentMethod,
    onSaved: async (method) => {
      if (method?.id) {
        const current = await db().payment_methods.get(method.id)
        await db().payment_methods.put({ ...current, ...method, sort: current?.sort ?? 99, sync_version: current?.sync_version ?? 0 })
      }
      sync()
      onSaved?.(method)
    },
  })
  return { save: mutate, isPending, errors }
}
