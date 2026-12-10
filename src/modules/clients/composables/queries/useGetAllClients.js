import { useOfflinePagedQuery } from '@/composables/query'
import { clientKeys } from '@/modules/clients/cache'
import { getAllClients } from '@/modules/clients/repositories'
import { readClientPage } from '@/modules/clients/local'

/**
 * Clientes por páginas (el cobrador solo recibe los de sus rutas). Con señal del API; sin señal, los de la ruta guardados
 * en el celular (con los registrados sin señal). `params`: los filtros de useListFilters.
 */
export const useGetAllClients = (params) => useOfflinePagedQuery({ queryKey: clientKeys.list, queryFn: getAllClients, localQuery: readClientPage, params })
