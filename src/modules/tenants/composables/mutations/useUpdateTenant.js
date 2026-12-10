import { useSaveMutation } from '@/composables/query'
import { tenantKeys } from '@/modules/tenants/cache'
import { updateTenant } from '@/modules/tenants/repositories'

/** `update({ id, name, is_active })`: renombrar o suspender todo el negocio. */
export const useUpdateTenant = () => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: updateTenant,
    invalidate: tenantKeys.all,
    redirectTo: { name: 'tenants-list' },
  })
  return { update: mutate, isPending, errors }
}
