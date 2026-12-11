import { computed, ref } from 'vue'
import { useOpenCashSession } from '@/modules/cashSessions/composables/mutations'
import { money } from '@/lib/format'

/**
 * Abrir caja (modal): a quién (la caja es de la persona, no de la ruta; viene de la fila del tablero o de la caja que
 * se acaba de liquidar), la base repartida en sus cuentas (efectivo y sus cuentas personales: p. ej. 150.000 en
 * efectivo y 100.000 en su Nequi) y una nota. `suggested`: { [cuenta]: monto } lo que le quedó al liquidar la anterior.
 * `onOpened(caja)` para ir a ella.
 */
export const useOpenCashForm = ({ onOpened } = {}) => {
  const open = ref(false)
  const target = ref(null)
  const accounts = ref([])
  const note = ref('')
  const { save, isPending, errors } = useOpenCashSession({
    onSaved: (session) => {
      open.value = false
      onOpened?.(session)
    },
  })
  const total = computed(() => accounts.value.reduce((sum, row) => sum + (Number(row.amount) || 0), 0))

  return {
    openFormVisible: open,
    openTarget: target,
    openAccounts: accounts,
    openTotal: computed(() => money(total.value)),
    openNote: note,
    openError: (key) => (errors.value?.[key] ? [].concat(errors.value[key])[0] : ''),
    startOpen: (row, suggested = {}) => {
      target.value = row
      const list = row?.hand_accounts?.length ? row.hand_accounts : [{ id: null, name: 'Efectivo', is_system: true }]
      accounts.value = list.map((account) => ({ id: account.id, name: account.name, isCash: !!account.is_system, logo: account.logo_url ?? null, amount: suggested?.[account.id] ?? 0 }))
      note.value = ''
      open.value = true
    },
    saveOpen: () => save({
      user_id: target.value.user_id,
      ...(accounts.value.some((row) => row.id)
        ? { accounts: accounts.value.filter((row) => row.id).map((row) => ({ payment_method_id: row.id, amount: Number(row.amount) || 0 })) }
        : { base_amount: total.value }),
      note: note.value.trim() || null,
    }),
    opening: isPending,
  }
}
