import { useAuthStore } from '@/modules/auth/store'
import { useLocalQuery } from '@/sync/composables'
import { readOpenBox } from '@/modules/cashSessions/local'

/** La caja abierta de quien usa el celular (es suya, en todas sus rutas; de la base local: sirve sin señal). null si no tiene. */
export const useGetOpenBox = () => {
  const auth = useAuthStore()
  return useLocalQuery((db, args) => readOpenBox(db, args.userId), () => ({ userId: auth.user?.id ?? null }))
}
