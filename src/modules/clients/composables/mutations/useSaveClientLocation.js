import { useSaveMutation } from '@/composables/query'
import { useLocalSession } from '@/sync/composables'
import { saveClientLocation } from '@/modules/clients/commands'

/**
 * `saveLocation({ id, latitude, longitude, location_accuracy })`: la casa del cliente que aún no tiene pin. Se guarda en
 * el celular (sale de una vez en el mapa) y sube sola.
 */
export const useSaveClientLocation = ({ onSaved } = {}) => {
  const { db, session } = useLocalSession()
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: ({ id, latitude, longitude, location_accuracy: accuracy }) => saveClientLocation(db(), { clientId: id, latitude, longitude, accuracy }, session()),
    onSaved,
  })
  return { saveLocation: mutate, isPending, errors }
}
