import { useSaveMutation } from '@/composables/query'
import { syncNow } from '@/sync/engine'
import { cashSessionKeys } from '@/modules/cashSessions/cache'
import { openCashSession } from '@/modules/cashSessions/repositories'

/** Abre la caja de un cobrador con su base (y la siguiente después de liquidar). `onSaved(caja)` para seguir en la pantalla. */
export const useOpenCashSession = ({ onSaved } = {}) => {
  // Si es la propia, "Mi caja" (que lee la base del celular) queda al día de una vez.
  const afterSave = (...args) => { syncNow(); onSaved?.(...args) }
  const { mutate, isPending, errors } = useSaveMutation({ mutationFn: openCashSession, invalidate: cashSessionKeys.all, onSaved: afterSave })
  return { save: mutate, isPending, errors }
}
