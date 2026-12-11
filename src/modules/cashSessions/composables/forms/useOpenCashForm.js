import { ref } from 'vue'
import { useOpenCashSession } from '@/modules/cashSessions/composables/mutations'

/**
 * Abrir caja (modal): a quién y en qué ruta (viene de la fila o de la caja que se acaba de liquidar), la base con la que
 * sale y una nota (p. ej. "turno de la tarde"). `onOpened(caja)` para ir a ella.
 */
export const useOpenCashForm = ({ onOpened } = {}) => {
  const open = ref(false)
  const target = ref(null)
  const base = ref(0)
  const note = ref('')
  const { save, isPending, errors } = useOpenCashSession({
    onSaved: (session) => {
      open.value = false
      onOpened?.(session)
    },
  })

  return {
    openFormVisible: open,
    openTarget: target,
    openBase: base,
    openNote: note,
    openError: (key) => (errors.value?.[key] ? [].concat(errors.value[key])[0] : ''),
    startOpen: (row, suggestedBase = 0) => {
      target.value = row
      base.value = suggestedBase
      note.value = ''
      open.value = true
    },
    saveOpen: () => save({ user_id: target.value.user_id, collection_route_id: target.value.route_id, base_amount: base.value ?? 0, note: note.value.trim() || null }),
    opening: isPending,
  }
}
