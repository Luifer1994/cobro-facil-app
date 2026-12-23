import { ref, toValue, watch } from 'vue'
import { useQueryClient } from '@tanstack/vue-query'
import { clientKeys } from '@/modules/clients/cache'
import { getClientByDocument } from '@/modules/clients/repositories'
import { lookupClientByDocument } from '@/modules/clients/local'
import { requireDb } from '@/sync/db'
import { isOnline } from '@/sync/network'
import { debounce } from '@/lib/utils'

/**
 * Mientras se escribe la cédula en el formulario, revisa (con espera) si ya es de otro cliente.
 * `existing` trae ese cliente o null. `ignoreId`: el cliente que se está editando, que no cuenta.
 */
export const useClientDocumentCheck = (documentNumber, { ignoreId } = {}) => {
  const queryClient = useQueryClient()
  const existing = ref(null)
  const checking = ref(false)
  let ticket = 0

  const check = debounce(async (value) => {
    const current = ++ticket
    if (!/^\d{5,10}$/.test(value ?? '')) {
      checking.value = false
      return
    }
    try {
      const found = await queryClient.fetchQuery({
        queryKey: clientKeys.byDocument(value),
        queryFn: () => lookupClientByDocument(requireDb(), value, isOnline.value ? getClientByDocument : null),
        staleTime: 0,
        retry: false,
        // Primero se busca en el celular: sin red también corre (por defecto TanStack la deja en pausa hasta que vuelva).
        networkMode: 'always',
      })
      if (current === ticket) existing.value = found.id === toValue(ignoreId) ? null : found
    } catch {
      if (current === ticket) existing.value = null
    } finally {
      if (current === ticket) checking.value = false
    }
  }, 400)

  watch(documentNumber, (value) => {
    existing.value = null
    checking.value = /^\d{5,10}$/.test(value ?? '')
    check(value)
  })

  return { existing, checking }
}
