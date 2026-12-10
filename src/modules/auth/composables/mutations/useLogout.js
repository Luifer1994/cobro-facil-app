import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { useRouter } from 'vue-router'
import { logout } from '@/modules/auth/repositories'
import { useAuthStore } from '@/modules/auth/store'

/** Cierra la sesión aunque el API falle, y vacía la caché: el siguiente que entre no ve datos de otro negocio. */
export const useLogout = () => {
  const auth = useAuthStore()
  const router = useRouter()
  const queryClient = useQueryClient()

  const { mutate, isPending } = useMutation({
    mutationFn: logout,
    onSettled: () => {
      auth.logout()
      queryClient.clear()
      router.push({ name: 'login' })
    },
  })

  return { logout: mutate, isPending }
}
