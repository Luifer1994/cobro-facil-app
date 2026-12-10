import { useOfflineDetailQuery } from '@/composables/query'
import { clientKeys } from '@/modules/clients/cache'
import { getClientById } from '@/modules/clients/repositories'
import { readClient } from '@/modules/clients/local'

/** Un cliente: del celular si está (también sin señal); si no, del API. */
export const useGetClientById = (id) => {
  const { data, isLoading } = useOfflineDetailQuery({ queryKey: clientKeys.detail, queryFn: getClientById, localQuery: readClient, id })
  return { client: data, isLoading }
}
