import { useSaveMutation } from '@/composables/query'
import { syncNow } from '@/sync/engine'
import { voidExpense } from '@/modules/expenses/repositories'

/** `voidExpense({ id, reason }, { onSuccess })`. Necesita conexión; al terminar baja los cambios al celular. */
export const useVoidExpense = () => {
  const { mutate, isPending, errors } = useSaveMutation({ mutationFn: voidExpense, onSaved: () => syncNow() })
  return { voidExpense: mutate, isPending, errors }
}
