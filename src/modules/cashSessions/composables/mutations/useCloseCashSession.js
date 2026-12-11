import { useSaveMutation } from '@/composables/query'
import { cashSessionKeys } from '@/modules/cashSessions/cache'
import { closeCashSession } from '@/modules/cashSessions/repositories'

/** Liquida la caja con el efectivo que entregó. `onSaved(caja)` para seguir en la pantalla. */
export const useCloseCashSession = ({ onSaved } = {}) => {
  const { mutate, isPending, errors } = useSaveMutation({ mutationFn: closeCashSession, invalidate: cashSessionKeys.all, onSaved })
  return { save: mutate, isPending, errors }
}
