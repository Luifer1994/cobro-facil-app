import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { useRouter } from 'vue-router'
import { forgetPushToken, takePushToken } from '@/lib/push'
import { logout, removeDevice } from '@/modules/auth/repositories'
import { useAuthStore } from '@/modules/auth/store'

/** Este celular deja de recibir las notificaciones de la cuenta. Nunca bloquea la salida. */
const forgetThisDevice = async () => {
  const token = takePushToken()
  if (!token) return
  await removeDevice(token).catch(() => {})
  await forgetPushToken().catch(() => {})
}

/** Cierra la sesión aunque el API falle, y vacía la caché: el siguiente que entre no ve datos de otro negocio. */
export const useLogout = () => {
  const auth = useAuthStore()
  const router = useRouter()
  const queryClient = useQueryClient()

  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      await forgetThisDevice()
      return logout()
    },
    onSettled: () => {
      auth.logout()
      queryClient.clear()
      router.push({ name: 'login' })
    },
  })

  return { logout: mutate, isPending }
}
