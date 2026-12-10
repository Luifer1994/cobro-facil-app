import { computed } from 'vue'
import { useAuthStore } from '@/modules/auth/store'
import { useBusinessDay, useCachedQuery, useLocalQuery } from '@/sync/composables'
import { isOnline } from '@/sync/network'
import { getLoanContext } from '@/modules/loans/repositories'
import { readPortfolio } from '@/modules/loans/local'
import { readSettings } from '@/modules/settings/local'

/**
 * Lo que necesita la pantalla de prestar: reglas del negocio, topes de la ruta y de quien presta, medios de entrega.
 * Se guarda en el celular para prestar sin señal; sin señal, lo que hay en la calle se recalcula con la copia local
 * (incluye lo prestado sin señal). El servidor vuelve a revisar los topes al subir.
 */
export const useGetLoanContext = () => {
  const auth = useAuthStore()
  const today = useBusinessDay()
  const { data, isLoading, fromCache } = useCachedQuery({ key: () => ['loan-context', auth.activeRouteId], queryFn: getLoanContext })
  const { data: portfolio } = useLocalQuery(async (db, args) => (args.offline ? readPortfolio(db, { today: args.today, overdueAfter: (await readSettings(db)).overdue_after }) : null), () => ({ offline: !isOnline.value, today: today.value }))
  return {
    context: computed(() => {
      const value = data.value
      if (!value) return value
      return portfolio.value === null || portfolio.value === undefined ? value : { ...value, route: { ...value.route, portfolio: portfolio.value } }
    }),
    isLoading,
    fromCache,
  }
}
