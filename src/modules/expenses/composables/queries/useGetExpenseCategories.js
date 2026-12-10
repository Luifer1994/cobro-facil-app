import { computed, toValue } from 'vue'
import { useLocalQuery } from '@/sync/composables'
import { readExpenseCategories } from '@/modules/expenses/local'

/** Categorías de gasto desde la base del celular. `onlyActive` (ref o valor) para el formulario. */
export const useGetExpenseCategories = (onlyActive = false) => {
  const { data, isLoading } = useLocalQuery((db, args) => readExpenseCategories(db, args), () => ({ onlyActive: toValue(onlyActive) }))
  return { categories: computed(() => data.value ?? []), isLoading }
}
