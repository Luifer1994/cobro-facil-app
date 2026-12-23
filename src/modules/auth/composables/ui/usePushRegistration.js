import { watch } from 'vue'
import { useRouter } from 'vue-router'
import { useQueryClient } from '@tanstack/vue-query'
import { useNotify } from '@/composables/feedback'
import {
  askPushPermission,
  isPushAvailable,
  onPushOpened,
  onPushReceived,
  onPushToken,
  pushPlatform,
  readPushToken,
  rememberPushToken,
} from '@/lib/push'
import { registerDevice } from '@/modules/auth/repositories'
import { useAuthStore } from '@/modules/auth/store'

/**
 * El celular recibe las notificaciones de quien tiene sesión en un negocio (créditos por aprobar, aprobados o rechazados):
 * se registra al entrar y cada vez que Firebase cambia el token. Con la app abierta, un aviso también refresca los datos en
 * pantalla; al tocarlo, la app va a la pantalla que trae. El panel central (sin negocio) no recibe. Se monta una vez en App.vue.
 */
export const usePushRegistration = () => {
  if (!isPushAvailable) return

  const auth = useAuthStore()
  const router = useRouter()
  const notify = useNotify()
  const queryClient = useQueryClient()
  const inTenant = () => auth.isAuthenticated && !!auth.tenantId

  const register = async (token) => {
    if (!token || !inTenant()) return
    await registerDevice({ token, platform: pushPlatform() })
      .then(() => rememberPushToken(token))
      .catch(() => {})
  }

  const enable = async () => {
    const permission = await askPushPermission().catch(() => 'denied')
    if (permission === 'granted') await register(await readPushToken().catch(() => null))
  }

  watch([() => auth.isAuthenticated, () => auth.tenantId, () => auth.user?.id], () => inTenant() && enable(), { immediate: true })

  Promise.resolve()
    .then(() => {
      onPushToken(register)
      onPushReceived((notification) => {
        queryClient.invalidateQueries()
        if (pushPlatform() === 'android' && notification.title) notify.info(notification.title, notification.body)
      })
      onPushOpened((data) => {
        if (typeof data.route === 'string' && data.route.startsWith('/')) router.push(data.route)
      })
    })
    .catch(() => {})
}
