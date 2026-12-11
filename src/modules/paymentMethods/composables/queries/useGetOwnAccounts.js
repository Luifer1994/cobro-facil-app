import { useAuthStore } from '@/modules/auth/store'
import { useLocalQuery } from '@/sync/composables'
import { readOwnAccounts } from '@/modules/paymentMethods/local'

/** Las cuentas personales de quien usa el celular (su Nequi, su banco), desde la base local: se ven sin señal. */
export const useGetOwnAccounts = () => {
  const auth = useAuthStore()
  return useLocalQuery((db, args) => readOwnAccounts(db, args.userId), () => ({ userId: auth.user?.id ?? null }))
}
