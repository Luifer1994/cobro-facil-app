import { usePagedQuery } from '@/composables/query'
import { tenantKeys } from '@/modules/tenants/cache'
import { getAllTenants } from '@/modules/tenants/repositories'

/** Negocios de la plataforma por páginas, con cuántos usuarios activos tiene cada uno. */
export const useGetAllTenants = (params) => usePagedQuery({ queryKey: tenantKeys.list, queryFn: getAllTenants, params })
