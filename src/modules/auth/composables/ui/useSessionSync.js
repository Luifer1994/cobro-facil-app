import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useEventListener } from '@vueuse/core'
import { useQueryClient } from '@tanstack/vue-query'
import { clearStoredRoutes } from '@/lib/map'
import { useGetSession } from '@/modules/auth/composables/queries'
import { useAuthStore } from '@/modules/auth/store'
import { useNotify } from '@/composables/feedback'
import { connectRealtime, disconnectRealtime } from '@/lib/realtime'
import { onAppReturn } from '@/lib/native'
import { validatePermissions } from '@/plugins/permissions'

const sameList = (a, b) => a.length === b.length && a.every((item) => b.includes(item))

/**
 * Mantiene permisos, roles y rutas al día sin cerrar sesión. Pide `auth/me` al abrir y volver a la app, cada 5 minutos,
 * cuando el API responde 403 y cuando Reverb avisa `session.changed` (rol editado, usuario editado, rutas cambiadas).
 * Si la pantalla abierta deja de estar permitida, lleva al inicio. Se monta una sola vez en App.vue.
 */
export const useSessionSync = () => {
  const auth = useAuthStore()
  const route = useRoute()
  const router = useRouter()
  const notify = useNotify()
  const queryClient = useQueryClient()
  const { session, refetch } = useGetSession(computed(() => auth.isAuthenticated))

  const refresh = () => { if (auth.isAuthenticated) refetch() }

  const leaveIfForbidden = () => {
    const permission = [...route.matched].reverse().find((record) => record.meta.permission)?.meta.permission
    if (route.name === 'no-access' || (permission && !validatePermissions(permission))) router.replace({ name: 'dashboard' })
  }

  watch(session, (value) => {
    if (!value?.user || !auth.isAuthenticated) return
    const before = [...auth.permissions]
    auth.applyProfile(value)
    if (sameList(before, auth.permissions)) return
    notify.info('Tus permisos cambiaron', 'El menú ya muestra lo que puedes hacer ahora.')
    leaveIfForbidden()
  })

  watch(() => auth.isAuthenticated, (authenticated) => {
    if (authenticated) return
    disconnectRealtime()
    // También cuando la sesión se vence sola: quien entre después no ve datos de otro negocio.
    queryClient.clear()
    clearStoredRoutes()
    if (route.matched.some((record) => record.meta.requiresAuth)) router.replace({ name: 'login' })
  })

  watch([() => auth.tenantId, () => auth.user?.id], ([tenantId, userId], _previous, onCleanup) => {
    if (!tenantId || !userId) return
    const echo = connectRealtime()
    if (!echo) return
    const onChange = (event) => {
      if (event?.roles?.length && !event.roles.some((role) => auth.roles.includes(role))) return
      refresh()
    }
    const channels = [`tenant.${tenantId}`, `tenant.${tenantId}.user.${userId}`]
    channels.forEach((name) => echo.private(name).listen('.session.changed', onChange))
    onCleanup(() => channels.forEach((name) => echo.leave(name)))
  }, { immediate: true })

  useEventListener(window, 'auth:forbidden', refresh)
  onAppReturn(refresh)
}
