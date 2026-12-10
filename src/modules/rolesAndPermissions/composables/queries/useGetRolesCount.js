import { useCountQuery } from '@/composables/query'
import { roleKeys } from '@/modules/rolesAndPermissions/cache'
import { getAllRoles } from '@/modules/rolesAndPermissions/repositories'

/** Total de roles del negocio (tarjeta del inicio). */
export const useGetRolesCount = (enabled) => useCountQuery({ queryKey: roleKeys.list, queryFn: getAllRoles, enabled })
