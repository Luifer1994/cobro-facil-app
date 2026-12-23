import { useSaveMutation } from '@/composables/query'
import { syncNow } from '@/sync/engine'
import { cashSessionKeys } from '@/modules/cashSessions/cache'
import { topUpCashSession } from '@/modules/cashSessions/repositories'

/** Recarga la base de una caja abierta. `onSaved(caja)` para seguir en la pantalla. */
export const useTopUpCashSession = ({ onSaved } = {}) => {
  // Si es la propia, "Mi caja" (que lee la base del celular) queda al día de una vez.
  const afterSave = (...args) => { syncNow(); onSaved?.(...args) }
  const { mutate, isPending, errors } = useSaveMutation({ mutationFn: topUpCashSession, invalidate: cashSessionKeys.all, onSaved: afterSave })
  return { save: mutate, isPending, errors }
}
