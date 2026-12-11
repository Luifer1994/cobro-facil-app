import { useSaveMutation } from '@/composables/query'
import { cashSessionKeys } from '@/modules/cashSessions/cache'
import { topUpCashSession } from '@/modules/cashSessions/repositories'

/** Recarga la base de una caja abierta. `onSaved(caja)` para seguir en la pantalla. */
export const useTopUpCashSession = ({ onSaved } = {}) => {
  const { mutate, isPending, errors } = useSaveMutation({ mutationFn: topUpCashSession, invalidate: cashSessionKeys.all, onSaved })
  return { save: mutate, isPending, errors }
}
