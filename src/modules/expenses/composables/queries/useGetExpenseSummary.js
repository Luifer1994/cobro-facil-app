import { computed, toValue } from 'vue'
import { keepPreviousData, useQuery } from '@tanstack/vue-query'
import { useLocalQuery } from '@/sync/composables'
import { isOnline } from '@/sync/network'
import { expenseKeys } from '@/modules/expenses/cache'
import { getExpenseSummary } from '@/modules/expenses/repositories'
import { readExpenseSummary } from '@/modules/expenses/local'

/** Total y por categoría del periodo (`period`: { from, to } o null = todo). Con señal del API; sin señal, del celular. */
export const useGetExpenseSummary = (period) => {
  const params = () => (toValue(period) ? { from: toValue(period).from, to: toValue(period).to } : { all: 1 })
  const remote = useQuery({
    queryKey: computed(() => expenseKeys.summary(params())),
    queryFn: () => getExpenseSummary(params()),
    enabled: isOnline,
    placeholderData: keepPreviousData,
  })
  const local = useLocalQuery((db, args) => (args.offline ? readExpenseSummary(db, args.period ?? {}) : null), () => ({ offline: !isOnline.value, period: toValue(period) }))
  return { summary: computed(() => (isOnline.value ? remote.data.value : local.data.value) ?? null) }
}
