import { useSaveMutation } from '@/composables/query'
import { roleKeys } from '@/modules/rolesAndPermissions/cache'
import { updateRole } from '@/modules/rolesAndPermissions/repositories'

/** `update({ id, name, permission_ids })`. */
export const useUpdateRole = () => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: updateRole,
    invalidate: roleKeys.all,
    redirectTo: { name: 'roles-list' },
  })
  return { update: mutate, isPending, errors }
}
