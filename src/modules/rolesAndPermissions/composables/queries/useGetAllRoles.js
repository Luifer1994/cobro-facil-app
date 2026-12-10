import { usePagedQuery } from '@/composables/query'
import { roleKeys } from '@/modules/rolesAndPermissions/cache'
import { getAllRoles } from '@/modules/rolesAndPermissions/repositories'

/** Roles del negocio por páginas, con sus permisos. `params`: los filtros de useListFilters. */
export const useGetAllRoles = (params) => usePagedQuery({ queryKey: roleKeys.list, queryFn: getAllRoles, params })
