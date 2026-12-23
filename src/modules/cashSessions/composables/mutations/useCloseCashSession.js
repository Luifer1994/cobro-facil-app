import { useSaveMutation } from '@/composables/query'
import { syncNow } from '@/sync/engine'
import { cashSessionKeys } from '@/modules/cashSessions/cache'
import { closeCashSession } from '@/modules/cashSessions/repositories'

/** Liquida la caja con el efectivo que entregó. `onSaved(caja)` para seguir en la pantalla. */
export const useCloseCashSession = ({ onSaved } = {}) => {
  // Si es la propia, "Mi caja" (que lee la base del celular) queda al día de una vez.
  const afterSave = (...args) => { syncNow(); onSaved?.(...args) }
  const { mutate, isPending, errors } = useSaveMutation({ mutationFn: closeCashSession, invalidate: cashSessionKeys.all, onSaved: afterSave })
  return { save: mutate, isPending, errors }
}
