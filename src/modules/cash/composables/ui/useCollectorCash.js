import { computed, ref } from 'vue'
import { useAuthStore } from '@/modules/auth/store'
import { useGetCollectorCash } from '@/modules/cash/composables/queries'
import { longDate, money, time } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`
const KIND_ICON = { payment: 'icon-[solar--wallet-money-linear]', loan: 'icon-[solar--hand-money-linear]', expense: 'icon-[solar--gas-station-linear]' }

/**
 * Mi caja: la cuenta del día (cobrado en efectivo − créditos entregados en efectivo − gastos = debo tener), lo cobrado
 * por otros medios, los movimientos de hoy y el conteo de billetes contra lo que debe tener.
 */
export const useCollectorCash = () => {
  const auth = useAuthStore()
  const { cash, isLoading } = useGetCollectorCash(computed(() => auth.user?.id ?? null))
  const count = ref({ 100000: 0, 50000: 0, 20000: 0, 10000: 0, 5000: 0, 2000: 0, 1000: 0, coins: 0 })

  return {
    loading: isLoading,
    dateLabel: longDate(),
    rows: computed(() => {
      const totals = cash.value?.totals
      if (!totals) return []
      return [
        { op: '+', tone: 'bg-success-soft text-success', label: `Cobrado en efectivo · ${plural(totals.cashCount, 'pago', 'pagos')}`, value: money(totals.cashCollected) },
        { op: '−', tone: 'bg-danger-soft text-danger', label: `Créditos que entregué · ${totals.lentCount}`, value: money(totals.lentCash) },
        { op: '−', tone: 'bg-danger-soft text-danger', label: 'Gastos', value: money(totals.expenses) },
      ]
    }),
    inHand: computed(() => cash.value?.totals.inHand ?? 0),
    // La base y las recargas de la oficina todavía no se registran en la app: si entregó más de lo que cobró, la
    // diferencia salió de ahí y se dice así (no como un "debo tener" negativo).
    totalLabel: computed(() => ((cash.value?.totals.inHand ?? 0) < 0 ? 'Salió de tu base' : 'Debo tener')),
    inHandLabel: computed(() => money(Math.abs(cash.value?.totals.inHand ?? 0))),
    baseNote: computed(() => ((cash.value?.totals.inHand ?? 0) < 0
      ? 'Entregaste en créditos más de lo que cobraste en efectivo: la diferencia salió de la base o de la recarga de la oficina.'
      : 'Sin contar la base ni las recargas de la oficina.')),
    otherLabel: computed(() => money(cash.value?.totals.otherCollected ?? 0)),
    movements: computed(() => (cash.value?.movements ?? []).map((row) => ({
      ...row,
      icon: KIND_ICON[row.kind],
      subtitle: [time(row.at), row.detail].filter(Boolean).join(' · '),
      amountLabel: `${row.sign < 0 ? '− ' : ''}${money(row.amount)}`,
    }))),
    count,
    expenseTo: validatePermissions('expenses-create') ? { name: 'expenses-create' } : null,
  }
}
