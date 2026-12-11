import { useSaveMutation } from '@/composables/query'
import { sync } from '@/sync/engine'
import { saveOwnPaymentMethod } from '@/modules/paymentMethods/repositories'

/** Guarda una cuenta personal (necesita señal) y baja los medios al celular para usarla de una. `onSaved(cuenta)`. */
export const useSaveOwnPaymentMethod = ({ onSaved } = {}) => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: saveOwnPaymentMethod,
    onSaved: (method) => {
      sync()
      onSaved?.(method)
    },
  })
  return { save: mutate, isPending, errors }
}
