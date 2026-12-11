import { computed } from 'vue'
import { useAuthStore } from '@/modules/auth/store'
import { useBusinessDay, useCachedQuery, useLocalQuery } from '@/sync/composables'
import { isOnline } from '@/sync/network'
import { getLoanContext } from '@/modules/loans/repositories'
import { readLoanContext } from '@/modules/loans/local'
import { validatePermissions } from '@/plugins/permissions'

/**
 * Lo que necesita la pantalla de prestar: reglas del negocio, topes de la ruta y de quien presta, medios de entrega.
 * Con señal del API (y queda guardado); sin señal, lo guardado o, si nunca se abrió con señal en esta ruta, lo arma el
 * celular con su base y la sesión. Los medios de entrega salen siempre de la base del celular (los que sincronizó) y lo
 * que hay en la calle, sin señal, se recalcula con la copia local. El servidor vuelve a revisar los topes al subir.
 */
export const useGetLoanContext = () => {
  const auth = useAuthStore()
  const today = useBusinessDay()
  const { data, isLoading, fromCache } = useCachedQuery({ key: () => ['loan-context', auth.activeRouteId], queryFn: getLoanContext })
  const { data: local, isLoading: loadingLocal } = useLocalQuery(readLoanContext, () => ({
    routeId: auth.activeRouteId,
    userId: auth.user?.id ?? null,
    business: validatePermissions('cash-settle'),
    today: today.value,
  }))

  // Quien presta, con la sesión (igual que el API).
  const lender = computed(() => {
    const user = auth.user ?? {}
    const canApprove = validatePermissions('loans-approve')
    return {
      name: user.name ?? '',
      loan_limit: canApprove ? null : user.loan_limit ?? null,
      can_change_interest: !!local.value?.settings?.collectors_can_change_interest || !!user.can_change_interest || canApprove,
      can_edit_charges: validatePermissions('loans-charges-edit'),
    }
  })

  return {
    context: computed(() => {
      const api = data.value
      const device = local.value
      if (!api && !device?.route) return api
      const base = api ?? { settings: device.settings, route: device.route, lender: lender.value, payment_methods: [] }
      return {
        ...base,
        route: !isOnline.value && device?.route ? { ...base.route, portfolio: device.route.portfolio } : base.route,
        payment_methods: device?.payment_methods?.length ? device.payment_methods : base.payment_methods ?? [],
      }
    }),
    isLoading: computed(() => isLoading.value && loadingLocal.value),
    fromCache,
  }
}
