import { ref } from 'vue'
import { useTopUpCashSession } from '@/modules/cashSessions/composables/mutations'

/** Recargar base (modal) a una caja abierta: cuánto y para qué. */
export const useTopUpCashForm = () => {
  const open = ref(false)
  const sessionId = ref(null)
  const amount = ref(0)
  const note = ref('')
  const { save, isPending, errors } = useTopUpCashSession({ onSaved: () => { open.value = false } })

  return {
    topUpVisible: open,
    topUpAmount: amount,
    topUpNote: note,
    topUpError: (key) => (errors.value?.[key] ? [].concat(errors.value[key])[0] : ''),
    startTopUp: (id) => {
      sessionId.value = id
      amount.value = 0
      note.value = ''
      open.value = true
    },
    saveTopUp: () => save({ id: sessionId.value, amount: amount.value, note: note.value.trim() || null }),
    toppingUp: isPending,
  }
}
