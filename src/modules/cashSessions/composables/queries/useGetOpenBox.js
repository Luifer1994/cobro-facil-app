import { useAuthStore } from '@/modules/auth/store'
import { useLocalQuery } from '@/sync/composables'
import { readOpenBox } from '@/modules/cashSessions/local'

/** La caja abierta de quien usa el celular en la ruta activa (de la base local: sirve sin señal). null si no tiene. */
export const useGetOpenBox = () => {
  const auth = useAuthStore()
  return useLocalQuery((db, args) => readOpenBox(db, args.userId, args.routeId), () => ({ userId: auth.user?.id ?? null, routeId: auth.activeRouteId }))
}
