import { useQuery } from '@tanstack/vue-query'
import { permissionKeys } from '@/modules/rolesAndPermissions/cache'
import { getPermissionGroups } from '@/modules/rolesAndPermissions/repositories'

/** Catálogo de permisos agrupado por módulo (formulario de rol). Casi no cambia: queda en caché. */
export const useGetPermissionGroups = () => {
  const query = useQuery({ queryKey: permissionKeys.groups(), queryFn: getPermissionGroups, staleTime: Infinity })
  return { groups: query.data, isLoading: query.isLoading }
}
