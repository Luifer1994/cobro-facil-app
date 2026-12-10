import { createQueryKeys } from '@/lib/query'

// Query keys de negocios: ['tenants'] → ['tenants', 'list', filtros] · ['tenants', 'detail', id].
export const tenantKeys = createQueryKeys('tenants')
