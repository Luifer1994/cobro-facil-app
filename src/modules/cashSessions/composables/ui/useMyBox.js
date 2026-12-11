import { computed } from 'vue'
import { useGetMyBox } from '@/modules/cashSessions/composables/queries'
import { useCashGate } from '@/modules/cashSessions/composables/ui/useCashGate'
import { CASH_ROWS, MOVEMENT_KIND } from '@/modules/cashSessions/constants'
import { syncBadge } from '@/sync/projection'
import { money, time } from '@/lib/format'

/**
 * "Mi caja" del cobrador (solo ver): cuánto debe entregar en efectivo y cómo se llega a esa cifra, lo cobrado por otros
 * medios y cada movimiento desde que le abrieron la caja. La cierra la oficina al liquidar.
 */
export const useMyBox = () => {
  const { data, isLoading } = useGetMyBox()
  const box = computed(() => data.value?.box ?? null)
  const gate = useCashGate()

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
      return [count(totals.cash_payments, 'cobro en efectivo', 'cobros en efectivo'), count(totals.loans, 'crédito', 'créditos'), count(totals.expenses_count, 'gasto', 'gastos')].join(' · ')
    }),
    rows: computed(() => CASH_ROWS.map((row) => ({ ...row, value: money(data.value?.totals?.[row.key] ?? 0) }))
      .filter((row) => row.key !== 'top_ups' || (data.value?.totals?.top_ups ?? 0) > 0)),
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
