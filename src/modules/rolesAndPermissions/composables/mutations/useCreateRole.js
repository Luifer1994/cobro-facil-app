import { useSaveMutation } from '@/composables/query'
import { roleKeys } from '@/modules/rolesAndPermissions/cache'
import { createRole } from '@/modules/rolesAndPermissions/repositories'

export const useCreateRole = () => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: createRole,
    invalidate: roleKeys.all,
    redirectTo: { name: 'roles-list' },
  })
  return { create: mutate, isPending, errors }
}
