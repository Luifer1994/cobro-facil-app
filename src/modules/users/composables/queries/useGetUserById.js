import { useDetailQuery } from '@/composables/query'
import { userKeys } from '@/modules/users/cache'
import { getUserById } from '@/modules/users/repositories'

export const useGetUserById = (id) => {
  const { data, isLoading } = useDetailQuery({ queryKey: userKeys.detail, queryFn: getUserById, id })
  return { user: data, isLoading }
}
