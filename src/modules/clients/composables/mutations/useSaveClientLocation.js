import { useSaveMutation } from '@/composables/query'
import { clientKeys } from '@/modules/clients/cache'
import { saveClientLocation } from '@/modules/clients/repositories'

/** `saveLocation({ id, latitude, longitude, location_accuracy })`: la casa del cliente que aún no tiene pin. */
export const useSaveClientLocation = ({ onSaved } = {}) => {
  const { mutate, isPending, errors } = useSaveMutation({ mutationFn: saveClientLocation, invalidate: clientKeys.all, onSaved })
  return { saveLocation: mutate, isPending, errors }
}
