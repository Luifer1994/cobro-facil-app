import { useDetailQuery } from '@/composables/query'
import { roleKeys } from '@/modules/rolesAndPermissions/cache'
import { getRoleById } from '@/modules/rolesAndPermissions/repositories'

export const useGetRoleById = (id) => {
  const { data, isLoading } = useDetailQuery({ queryKey: roleKeys.detail, queryFn: getRoleById, id })
  return { role: data, isLoading }
}
