import { computed } from 'vue'
import { useAuthStore } from '@/modules/auth/store'
import { isOnline } from '@/sync/network'
import { syncNow, syncState } from '@/sync/engine'
import { validatePermissions } from '@/plugins/permissions'

/**
 * ¿El celular ya tiene la ruta para trabajar? Un solo lugar para lo que antes cada pantalla adivinaba (y se quedaba
 * "cargando" para siempre cuando la ruta nunca llegaba).
 *
 * state:
 * - ready      ya bajó la ruta (funciona sin señal desde aquí);
 * - preparing  la está bajando ahora (ahí sí se ve cargando);
 * - no-route   el usuario no tiene ruta activa (negocio sin rutas o sin asignar): no hay nada que bajar;
 * - offline    sin señal y nunca la ha bajado;
 * - error      intentó bajarla y falló (con el motivo).
 *
 * notice: { icon, title, text, retry, actionTo, actionLabel } para mostrar en la pantalla cuando no está lista.
 */
export const useRouteData = () => {
  const auth = useAuthStore()

  const state = computed(() => {
    if (syncState.ready) return 'ready'
    if (!auth.activeRouteId) return 'no-route'
    if (!isOnline.value) return 'offline'
    if (syncState.lastError) return 'error'
    return 'preparing'
  })

  const notice = computed(() => {
    switch (state.value) {
      case 'no-route': {
        const canCreate = validatePermissions('routes-create')
        return {
          icon: 'icon-[solar--route-linear]',
          title: canCreate ? 'Aún no hay rutas' : 'No tienes una ruta asignada',
          text: canCreate
            ? 'Crea la primera ruta y asígnale sus cobradores: aquí aparecerá lo que toca cobrar.'
            : 'Pide al administrador que te asigne una ruta para ver a quién cobrar.',
          actionTo: canCreate ? { name: 'routes-create' } : null,
          actionLabel: canCreate ? 'Crear ruta' : '',
          retry: false,
        }
      }
      case 'offline':
        return {
          icon: 'icon-[solar--cloud-cross-linear]',
          title: 'Necesitas señal esta primera vez',
          text: 'Conéctate un momento para bajar tu ruta. Después funciona sin señal.',
          retry: true,
        }
      case 'error':
        return {
          icon: 'icon-[solar--danger-triangle-linear]',
          title: 'No pudimos bajar tu ruta',
          text: syncState.lastError,
          retry: true,
        }
      default:
        return null
    }
  })

  return {
    state,
    preparing: computed(() => state.value === 'preparing'),
    notice,
    retry: syncNow,
  }
}
