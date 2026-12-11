import { useAuthStore } from '@/modules/auth/store'
import { useLocalQuery } from '@/sync/composables'
import { readActivePaymentMethods, readUsableMethods } from '@/modules/paymentMethods/local'
import { validatePermissions } from '@/plugins/permissions'

/**
 * Medios de pago activos desde la base del celular (sirve sin señal). Con `purpose` solo los que puede usar quien está
 * en el celular: 'spend' (gastar o prestar: su efectivo y sus cuentas) o 'collect' (cobrar). Sin `purpose`, todos.
 */
export const useGetActivePaymentMethods = (purpose = null) => {
  const auth = useAuthStore()
  return useLocalQuery(
    (db, args) => (args.purpose ? readUsableMethods(db, args) : readActivePaymentMethods(db)),
    () => ({ purpose, userId: auth.user?.id ?? null, business: validatePermissions('cash-settle') }),
  )
}
