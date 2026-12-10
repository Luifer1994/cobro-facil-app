import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { userKeys } from '@/modules/users/cache'
import { USER_OPTIONS_LIMIT } from '@/modules/users/constants'
import { getAllUsers } from '@/modules/users/repositories'

/** Usuarios activos del negocio como opciones `{ label, value }` para asignarlos a una ruta. */
export const useGetCollectorOptions = () => {
  const query = useQuery({
    queryKey: userKeys.options(),
    queryFn: () => getAllUsers({ page: 1, limit: USER_OPTIONS_LIMIT, active: 1 }),
    select: (source) => (source?.data ?? []).map((user) => ({ label: user.name, value: user.id })),
  })
  return { options: computed(() => query.data.value ?? []), isLoading: query.isLoading }
}
