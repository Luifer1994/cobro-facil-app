import { computed, toValue } from 'vue'
import { useLocalQuery } from '@/sync/composables'
import { readExpenseSummary, readExpenses } from '@/modules/expenses/local'

/** Gastos y su resumen entre dos días (`range`: { from, to } ref o getter), desde la base del celular. */
export const useGetExpenses = (range) => {
  const list = useLocalQuery((db, args) => readExpenses(db, args), () => ({ ...toValue(range) }))
  const summary = useLocalQuery((db, args) => readExpenseSummary(db, args), () => ({ ...toValue(range) }))
  return {
    expenses: computed(() => list.data.value ?? []),
    summary: summary.data,
    isLoading: computed(() => list.isLoading.value || summary.isLoading.value),
  }
}
