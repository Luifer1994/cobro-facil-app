import { useSaveMutation } from '@/composables/query'
import { syncNow } from '@/sync/engine'
import { voidExpense } from '@/modules/expenses/repositories'
import { expenseKeys } from '@/modules/expenses/cache'

/** `voidExpense({ id, reason }, { onSuccess })`. Necesita conexión; al terminar baja los cambios al celular. */
export const useVoidExpense = () => {
  const { mutate, isPending, errors } = useSaveMutation({ mutationFn: voidExpense, invalidate: expenseKeys.all, onSaved: () => syncNow() })
  return { voidExpense: mutate, isPending, errors }
}
