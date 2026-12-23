import { computed } from 'vue'
import { useGetMyBox } from '@/modules/cashSessions/composables/queries'
import { useCashGate } from '@/modules/cashSessions/composables/ui/useCashGate'
import { MOVEMENT_KIND } from '@/modules/cashSessions/constants'
import { useTopUpCashForm } from '@/modules/cashSessions/composables/forms'
import { cashAccountRows } from '@/modules/cashSessions/local'
import { useGetOwnAccounts } from '@/modules/paymentMethods/composables'
import { syncBadge } from '@/sync/projection'
import { isOnline } from '@/sync/network'
import { validatePermissions } from '@/plugins/permissions'
import { money, time } from '@/lib/format'

/**
 * "Mi caja": por cuenta (efectivo y sus cuentas personales) cuánto debería tener y de dónde sale, lo que le
 * pagaron a cuentas del negocio, cada movimiento desde que le abrieron la caja y sus cuentas personales (agregar o
 * cambiar). Quien liquida (cash-settle) puede recargarla desde aquí, con señal. La cierra la oficina al liquidar.
 */
export const useMyBox = () => {
  const { data, isLoading } = useGetMyBox()
  const box = computed(() => data.value?.box ?? null)
  const gate = useCashGate()
  const { data: ownAccounts } = useGetOwnAccounts()
  const activeAccounts = computed(() => (ownAccounts.value ?? []).filter((method) => method.is_active))
  const topUpForm = useTopUpCashForm()

  return {
    loading: computed(() => isLoading.value && data.value === undefined),
    hasBox: computed(() => !!box.value),
    closedText: gate.text,
    openTo: gate.openTo,
    expensesOther: computed(() => (data.value?.totals?.expenses_other ? money(data.value.totals.expenses_other) : '')),
    eyebrow: computed(() => (box.value ? `Abierta desde las ${time(box.value.opened_at)}` : 'Caja')),
    expected: computed(() => data.value?.expected ?? 0),
    negative: computed(() => (data.value?.expected ?? 0) < 0),
    heroNote: computed(() => {
      const totals = data.value?.totals
      if (!totals) return ''
      const count = (n, one, many) => `${n} ${n === 1 ? one : many}`
      return [count(totals.cash_payments, 'cobro', 'cobros'), count(totals.loans, 'crédito', 'créditos'), count(totals.expenses_count, 'gasto', 'gastos')].join(' · ')
    }),
    accounts: computed(() => cashAccountRows(data.value?.totals?.accounts ?? [])),
    expectedLabel: computed(() => money(data.value?.expected ?? 0)),
    ownAccounts: computed(() => activeAccounts.value.map((method) => ({ ...method, detail: [method.account_number, method.account_holder].filter(Boolean).join(' · ') || 'Sin número' }))),
    accountsTo: { name: 'my-accounts' },
    ...topUpForm,
    canRecharge: computed(() => !!box.value && isOnline.value && validatePermissions('cash-settle')),
    startMyTopUp: () => topUpForm.startTopUp(box.value.id, [{ id: null, name: 'Efectivo', is_system: true }, ...activeAccounts.value]),
    others: computed(() => (data.value?.totals?.other_methods ?? []).map((method) => ({
      ...method,
      detail: `${method.count} ${method.count === 1 ? 'pago' : 'pagos'}`,
      value: money(method.amount),
    }))),
    othersTotal: computed(() => money(data.value?.otherTotal ?? 0)),
    movements: computed(() => (data.value?.movements ?? []).map((move) => {
      const kind = MOVEMENT_KIND[move.kind]
      const sign = move.kind === 'payment' ? '+' : '−'
      return {
        ...move,
        icon: kind.icon,
        tone: kind.tone,
        subtitle: [kind.label, move.method, time(move.at)].filter(Boolean).join(' · '),
        value: `${move.cash ? sign : ''}${money(move.amount)}`,
        valueTone: !move.cash ? 'text-muted-foreground' : sign === '+' ? 'text-success' : 'text-danger',
        sync: syncBadge({ _sync: move.sync }),
      }
    })),
  }
}
