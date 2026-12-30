import { computed, ref } from 'vue'
import { useTopUpCashSession } from '@/modules/cashSessions/composables/mutations'
import { country } from '@/lib/country'
import { money } from '@/lib/format'

/**
 * Recargar base (modal) a una caja abierta, repartida en sus cuentas: lo que le das en efectivo y lo que le consignas a
 * cada una de sus cuentas (p. ej. 50.000 en efectivo y 100.000 a su Nequi), y para qué. `name`: de quién es la caja
 * (vacío, la propia).
 */
export const useTopUpCashForm = () => {
  const open = ref(false)
  const sessionId = ref(null)
  const target = ref('')
  const accounts = ref([])
  const note = ref('')
  const { save, isPending, errors } = useTopUpCashSession({ onSaved: () => { open.value = false } })
  const total = computed(() => accounts.value.reduce((sum, row) => sum + (Number(row.amount) || 0), 0))

  return {
    topUpVisible: open,
    topUpTarget: target,
    topUpAccounts: accounts,
    topUpTotal: computed(() => money(total.value)),
    topUpNote: note,
    canTopUp: computed(() => total.value >= country().money.min_loan),
    topUpError: (key) => (errors.value?.[key] ? [].concat(errors.value[key])[0] : ''),
    startTopUp: (id, handAccounts = [], name = '') => {
      sessionId.value = id
      target.value = name
      const list = handAccounts.length ? handAccounts : [{ id: null, name: 'Efectivo', is_system: true }]
      accounts.value = list.map((account) => ({ id: account.id, name: account.name, isCash: !!account.is_system, logo: account.logo_url ?? null, amount: 0 }))
      note.value = ''
      open.value = true
    },
    saveTopUp: () => save({
      id: sessionId.value,
      accounts: accounts.value.map((row) => ({ payment_method_id: row.id, amount: Number(row.amount) || 0 })),
      note: note.value.trim() || null,
    }),
    toppingUp: isPending,
  }
}
