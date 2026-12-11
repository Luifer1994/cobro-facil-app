import { toValue } from 'vue'
import { useBusinessDay, useLocalQuery } from '@/sync/composables'
import { readCollectorCash } from '@/modules/cash/local'

/** La caja del día del cobrador (`userId` ref o getter), desde el celular: funciona sin señal. */
export const useGetCollectorCash = (userId) => {
  const today = useBusinessDay()
  const { data, isLoading } = useLocalQuery(readCollectorCash, () => ({ today: today.value, userId: toValue(userId) }))
  return { cash: data, isLoading }
}
