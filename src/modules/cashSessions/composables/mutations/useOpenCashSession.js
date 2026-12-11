import { useSaveMutation } from '@/composables/query'
import { cashSessionKeys } from '@/modules/cashSessions/cache'
import { openCashSession } from '@/modules/cashSessions/repositories'

/** Abre la caja de un cobrador con su base (y la siguiente después de liquidar). `onSaved(caja)` para seguir en la pantalla. */
export const useOpenCashSession = ({ onSaved } = {}) => {
  const { mutate, isPending, errors } = useSaveMutation({ mutationFn: openCashSession, invalidate: cashSessionKeys.all, onSaved })
  return { save: mutate, isPending, errors }
}
