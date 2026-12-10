import { usePagedQuery } from '@/composables/query'
import { clientKeys } from '@/modules/clients/cache'
import { getAllClients } from '@/modules/clients/repositories'

/** Clientes por páginas (el cobrador solo recibe los de sus rutas). `params`: los filtros de useListFilters. */
export const useGetAllClients = (params) => usePagedQuery({ queryKey: clientKeys.list, queryFn: getAllClients, params })
