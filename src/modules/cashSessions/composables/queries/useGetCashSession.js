import { useDetailQuery } from '@/composables/query'
import { cashSessionKeys } from '@/modules/cashSessions/cache'
import { getCashSession } from '@/modules/cashSessions/repositories'

/** Una caja con su cuenta (en vivo si está abierta). */
export const useGetCashSession = (id) => {
  const { data, isLoading } = useDetailQuery({ queryKey: cashSessionKeys.detail, queryFn: getCashSession, id })
  return { session: data, isLoading }
}
