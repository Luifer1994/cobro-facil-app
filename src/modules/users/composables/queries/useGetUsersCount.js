import { useCountQuery } from '@/composables/query'
import { userKeys } from '@/modules/users/cache'
import { getAllUsers } from '@/modules/users/repositories'

/** Total de usuarios del negocio (tarjeta del inicio). */
export const useGetUsersCount = (enabled) => useCountQuery({ queryKey: userKeys.list, queryFn: getAllUsers, enabled })
