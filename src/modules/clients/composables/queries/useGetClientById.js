import { useDetailQuery } from '@/composables/query'
import { clientKeys } from '@/modules/clients/cache'
import { getClientById } from '@/modules/clients/repositories'

export const useGetClientById = (id) => {
  const { data, isLoading } = useDetailQuery({ queryKey: clientKeys.detail, queryFn: getClientById, id })
  return { client: data, isLoading }
}
