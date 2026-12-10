import { usePagedQuery } from '@/composables/query'
import { userKeys } from '@/modules/users/cache'
import { getAllUsers } from '@/modules/users/repositories'

/** Usuarios del negocio por páginas. `params`: los filtros de useListFilters. */
export const useGetAllUsers = (params) => usePagedQuery({ queryKey: userKeys.list, queryFn: getAllUsers, params })
