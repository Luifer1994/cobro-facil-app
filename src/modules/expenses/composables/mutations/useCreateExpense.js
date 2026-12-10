import { useSaveMutation } from '@/composables/query'
import { useLocalSession } from '@/sync/composables'
import { createExpense } from '@/modules/expenses/commands'

/** Registra el gasto en el celular (sube solo, con o sin señal). `onSaved(gasto)` para volver o seguir. */
export const useCreateExpense = ({ onSaved } = {}) => {
  const { db, session } = useLocalSession()
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: (input) => createExpense(db(), input, session()),
    onSaved,
  })
  return { create: mutate, isPending, errors }
}
