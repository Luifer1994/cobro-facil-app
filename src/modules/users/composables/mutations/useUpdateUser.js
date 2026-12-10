import { useSaveMutation } from '@/composables/query'
import { userKeys } from '@/modules/users/cache'
import { updateUser } from '@/modules/users/repositories'

/** `update({ id, ...datos })`. */
export const useUpdateUser = () => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: updateUser,
    invalidate: userKeys.all,
    redirectTo: { name: 'users-list' },
  })
  return { update: mutate, isPending, errors }
}
