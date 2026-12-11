import { useAuthStore } from '@/modules/auth/store'
import { useBusinessDay, useLocalQuery } from '@/sync/composables'
import { readMyBox } from '@/modules/cashSessions/local'

/** "Mi caja": la caja abierta de quien usa el celular y cómo va, desde la base local (también sin señal). */
export const useGetMyBox = () => {
  const auth = useAuthStore()
  const today = useBusinessDay()
  return useLocalQuery((db, args) => readMyBox(db, args), () => ({ userId: auth.user?.id ?? null, routeId: auth.activeRouteId, today: today.value }))
}
