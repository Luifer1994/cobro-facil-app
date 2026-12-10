import { useDetailQuery } from '@/composables/query'
import { tenantKeys } from '@/modules/tenants/cache'
import { getTenantById } from '@/modules/tenants/repositories'

export const useGetTenantById = (id) => {
  const { data, isLoading } = useDetailQuery({ queryKey: tenantKeys.detail, queryFn: getTenantById, id })
  return { tenant: data, isLoading }
}
