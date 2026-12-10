import { useSaveMutation } from '@/composables/query'
import { userKeys } from '@/modules/users/cache'
import { createUser } from '@/modules/users/repositories'

export const useCreateUser = () => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: createUser,
    invalidate: userKeys.all,
    redirectTo: { name: 'users-list' },
  })
  return { create: mutate, isPending, errors }
}
