import { computed } from 'vue'
import { useQueryClient } from '@tanstack/vue-query'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/modules/auth/store'
import { ROUTE_COLORS } from '@/modules/collectionRoutes/constants'
import { useConfirmDialog, useNotify } from '@/composables/feedback'

const dotOf = (color) => (ROUTE_COLORS.find((option) => option.value === color) ?? ROUTE_COLORS[0]).dot

/**
 * Ruta en la que se trabaja (como la sede en Blyfast): los cobros, créditos y la caja son de la ruta activa.
 * Solo se puede cambiar si el usuario tiene más de una. Pide confirmación, descarta los datos de la ruta
 * anterior (todo se vuelve a pedir con el nuevo X-Route-ID) y vuelve al inicio.
 */
export const useSwitchCollectionRoute = () => {
  const auth = useAuthStore()
  const queryClient = useQueryClient()
  const router = useRouter()
  const { confirm } = useConfirmDialog()
  const notify = useNotify()

  const options = computed(() => auth.routes.map((route) => ({ label: route.name, value: route.id, dot: dotOf(route.color) })))

  const switchTo = async (routeId) => {
    const route = auth.routes.find((item) => item.id === routeId)
    if (!route || routeId === auth.activeRouteId) return
    const accepted = await confirm({
      header: `¿Pasar a la ruta ${route.name}?`,
      message: 'Los cobros, los créditos y la caja que ves pasan a ser los de esa ruta. Guarda lo que tengas pendiente antes de cambiar.',
      acceptLabel: 'Cambiar de ruta',
      rejectLabel: 'Seguir aquí',
    })
    if (!accepted) return
    auth.setActiveRoute(route.id)
    queryClient.resetQueries()
    await router.push({ name: 'dashboard' })
    notify.success('Ruta cambiada', `Ahora trabajas en ${route.name}.`)
  }

  return {
    canSwitch: computed(() => auth.hasTenant && auth.routes.length > 1),
    options,
    activeOption: computed(() => options.value.find((option) => option.value === auth.activeRouteId) ?? null),
    activeRouteId: computed({ get: () => auth.activeRouteId, set: switchTo }),
  }
}
