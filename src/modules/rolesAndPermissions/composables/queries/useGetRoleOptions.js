import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { roleKeys } from '@/modules/rolesAndPermissions/cache'
import { ROLE_OPTIONS_LIMIT } from '@/modules/rolesAndPermissions/constants'
import { getAllRoles } from '@/modules/rolesAndPermissions/repositories'

/** Roles como opciones `{ label, value }` para un select (formulario de usuario, filtro por rol). */
export const useGetRoleOptions = () => {
  const query = useQuery({
    queryKey: roleKeys.options(),
    queryFn: () => getAllRoles({ page: 1, limit: ROLE_OPTIONS_LIMIT }),
    select: (source) => (source?.data ?? []).map((role) => ({ label: role.name, value: role.id })),
  })
  return { options: computed(() => query.data.value ?? []), isLoading: query.isLoading }
}
