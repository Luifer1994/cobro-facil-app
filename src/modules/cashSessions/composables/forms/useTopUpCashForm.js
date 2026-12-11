import { ref } from 'vue'
import { useTopUpCashSession } from '@/modules/cashSessions/composables/mutations'

/** Recargar base (modal) a una caja abierta: cuánto, a qué cuenta (efectivo o p. ej. una consignación a su Nequi) y para qué. */
export const useTopUpCashForm = () => {
  const open = ref(false)
  const sessionId = ref(null)
  const accountId = ref(null)
  const amount = ref(0)
  const note = ref('')
  const { save, isPending, errors } = useTopUpCashSession({ onSaved: () => { open.value = false } })

  return {
    topUpVisible: open,
    topUpAmount: amount,
    topUpAccount: accountId,
    topUpNote: note,
    topUpError: (key) => (errors.value?.[key] ? [].concat(errors.value[key])[0] : ''),
    startTopUp: (id, defaultAccount = null) => {
      sessionId.value = id
      accountId.value = defaultAccount
      amount.value = 0
      note.value = ''
      open.value = true
    },
    saveTopUp: () => save({ id: sessionId.value, amount: amount.value, payment_method_id: accountId.value || null, note: note.value.trim() || null }),
    toppingUp: isPending,
  }
}
