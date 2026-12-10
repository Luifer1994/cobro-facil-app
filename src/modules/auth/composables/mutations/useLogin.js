import { useMutation } from '@tanstack/vue-query'
import { useRoute, useRouter } from 'vue-router'
import { login } from '@/modules/auth/repositories'
import { useAuthStore } from '@/modules/auth/store'
import { useApiErrors, useApiSuccess } from '@/composables/api'

// Solo rutas internas: un ?redirect=//otro-sitio no puede sacar a nadie de la app.
const safeRedirect = (value) => (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : null)

/** Entra con correo, contraseña y negocio elegido; guarda la sesión y vuelve a donde iba. */
export const useLogin = () => {
  const auth = useAuthStore()
  const route = useRoute()
  const router = useRouter()
  const { handleApiError } = useApiErrors()
  const { handleApiSuccess } = useApiSuccess()

  const { mutate, isPending } = useMutation({
    mutationFn: login,
    onSuccess: (envelope) => {
      auth.applySession(envelope.data)
      handleApiSuccess(envelope)
      router.push(safeRedirect(route.query.redirect) ?? { name: 'dashboard' })
    },
    onError: handleApiError,
  })

  return { login: mutate, isPending }
}
