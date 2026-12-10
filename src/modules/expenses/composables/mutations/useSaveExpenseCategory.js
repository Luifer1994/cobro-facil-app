import { useSaveMutation } from '@/composables/query'
import { syncNow } from '@/sync/engine'
import { createExpenseCategory, updateExpenseCategory } from '@/modules/expenses/repositories'

/** Crea (sin id) o edita una categoría de gasto. Necesita conexión; luego la baja a los celulares. */
export const useSaveExpenseCategory = ({ onSaved } = {}) => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: (data) => (data.id ? updateExpenseCategory(data) : createExpenseCategory(data)),
    onSaved: (saved, variables) => {
      syncNow()
      onSaved?.(saved, variables)
    },
  })
  return { save: mutate, isPending, errors }
}
