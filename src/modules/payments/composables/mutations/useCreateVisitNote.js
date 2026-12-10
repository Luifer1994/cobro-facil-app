import { useSaveMutation } from '@/composables/query'
import { useLocalSession } from '@/sync/composables'
import { createVisitNote } from '@/modules/payments/commands'

/** Nota rápida nueva del "no pagó" (también sin señal). `onSaved(nota)` para elegirla de una vez. */
export const useCreateVisitNote = ({ onSaved } = {}) => {
  const { db, session } = useLocalSession()
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: (input) => createVisitNote(db(), input, session()),
    onSaved,
  })
  return { createNote: mutate, isPending, errors }
}
