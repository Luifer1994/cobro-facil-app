import { useCountQuery } from '@/composables/query'
import { tenantKeys } from '@/modules/tenants/cache'
import { getAllTenants } from '@/modules/tenants/repositories'

/** Cuántos negocios hay; con `active` (true/false) solo los activos o los suspendidos. */
export const useGetTenantsCount = (enabled, active) => useCountQuery({
  queryKey: tenantKeys.list,
  queryFn: getAllTenants,
  params: active === undefined ? {} : { active: active ? 1 : 0 },
  enabled,
})
