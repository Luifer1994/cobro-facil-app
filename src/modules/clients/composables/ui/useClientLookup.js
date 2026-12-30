import { ref } from 'vue'
import { useQueryClient } from '@tanstack/vue-query'
import { clientKeys } from '@/modules/clients/cache'
import { getClientByDocument } from '@/modules/clients/repositories'
import { lookupClientByDocument } from '@/modules/clients/local'
import { documentMessage, isDocument } from '@/lib/country'
import { requireDb } from '@/sync/db'
import { isNetworkError, isOnline, markUnreachable } from '@/sync/network'

/**
 * Primer paso para registrar un cliente o prestarle: se escribe la cédula y se busca (primero en el celular: también
 * sin señal; si no está y hay conexión, en el API).
 * `status`: idle → found (trae `client`) | missing (no existe: hay que registrarlo).
 * `onFound(client)` y `onMissing(cédula)` dejan que cada pantalla decida qué hacer.
 * Si el API no responde (la señal se cayó y la app aún no lo sabe), sigue con lo del celular: se registra igual y al
 * subir el servidor revisa que la cédula no esté repetida (`checkedOffline` lo avisa en la pantalla).
 */
export const useClientLookup = ({ onFound, onMissing } = {}) => {
  const queryClient = useQueryClient()
  const documentNumber = ref('')
  const searching = ref(false)
  const status = ref('idle')
  const client = ref(null)
  const error = ref('')
  const checkedOffline = ref(false)

  const search = async () => {
    error.value = ''
    if (!isDocument(documentNumber.value)) {
      error.value = `${documentMessage()}.`
      return
    }
    searching.value = true
    checkedOffline.value = !isOnline.value
    try {
      const found = await queryClient.fetchQuery({
        queryKey: clientKeys.byDocument(documentNumber.value),
        queryFn: () => lookupClientByDocument(requireDb(), documentNumber.value, isOnline.value ? getClientByDocument : null),
        staleTime: 0,
        retry: false,
        // Primero se busca en el celular: sin red también corre (por defecto TanStack la deja en pausa hasta que vuelva).
        networkMode: 'always',
      })
      client.value = found
      status.value = 'found'
      onFound?.(found)
    } catch (failure) {
      if (isNetworkError(failure)) {
        markUnreachable()
        checkedOffline.value = true
        client.value = null
        status.value = 'missing'
        onMissing?.(documentNumber.value)
        return
      }
      if (failure?.response?.status !== 404) {
        error.value = 'No pudimos buscar. Revisa la conexión e intenta de nuevo.'
        return
      }
      client.value = null
      status.value = 'missing'
      onMissing?.(documentNumber.value)
    } finally {
      searching.value = false
    }
  }

  const reset = () => {
    status.value = 'idle'
    client.value = null
    error.value = ''
  }

  return { documentNumber, searching, status, client, error, checkedOffline, search, reset }
}
