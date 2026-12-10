import { useSaveMutation } from '@/composables/query'
import { tenantKeys } from '@/modules/tenants/cache'
import { createTenant } from '@/modules/tenants/repositories'

/** Registra el negocio: tarda unos segundos porque crea su base de datos. */
export const useCreateTenant = () => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: createTenant,
    invalidate: tenantKeys.all,
    redirectTo: { name: 'tenants-list' },
  })
  return { create: mutate, isPending, errors }
}
