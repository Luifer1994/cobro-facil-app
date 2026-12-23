import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/modules/auth/store'
import { useGetCashBoard } from '@/modules/cashSessions/composables/queries'
import { useOpenCashForm, useTopUpCashForm } from '@/modules/cashSessions/composables/forms'
import { dateKey, parseDate } from '@/lib/loan'
import { longDate, money, time } from '@/lib/format'

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`
const expectedOf = (open) => (open ? open.expected_cash ?? 0 : 0)

/**
 * Liquidación del día (docs/design-system: liquidacion): lo que deben entregar entre todos y, por cobrador, su caja
 * abierta con la cuenta en vivo, las ya liquidadas hoy (cuadradas o con diferencia) o "sin caja" con lo que lleva hecho.
 */
export const useCashBoard = () => {
  const router = useRouter()
  const date = ref(dateKey(new Date()))
  const { board, isLoading, isFetching } = useGetCashBoard(date)
  // Al abrir se queda en el tablero: la caja aparece ahí mismo, con Recargar y Liquidar.
  const openForm = useOpenCashForm()
  const topUpForm = useTopUpCashForm()
  const auth = useAuthStore()
  const route = useRoute()

  // Quien liquida también cobra o presta: necesita su propia caja (aunque no esté asignado a ninguna ruta).
  const myRow = computed(() => (board.value?.rows ?? []).find((row) => row.user_id === auth.user?.id) ?? null)
  const mineFirst = (rows) => [...rows].sort((a, b) => Number(b.user_id === auth.user?.id) - Number(a.user_id === auth.user?.id))
  const canOpenMine = computed(() => !!board.value && !myRow.value?.open)
  const openMine = () => openForm.startOpen(myRow.value ?? { user_id: auth.user?.id, name: auth.user?.name ?? 'Tú' })
  // Desde el aviso "Tu caja no está abierta" llega con ?open=me: abre el formulario de una vez.
  watch(board, (value) => {
    if (!value || route.query.open !== 'me') return
    router.replace({ query: {} })
    if (canOpenMine.value) openMine()
  }, { immediate: true })

  return {
    loading: isLoading,
    refreshing: isFetching,
    date: computed({ get: () => parseDate(date.value), set: (value) => { if (value) date.value = dateKey(value) } }),
    maxDate: new Date(),
    dateLabel: computed(() => longDate(parseDate(date.value))),
    hero: computed(() => {
      const value = board.value?.hero
      if (!value) return null
      return {
        value: value.to_deliver,
        note: `${plural(value.closed, 'caja liquidada', 'cajas liquidadas')} · ${plural(value.open, 'abierta', 'abiertas')}`,
        split: [
          { label: 'Bases', value: value.base },
          { label: 'Cobrado', value: value.cash_collected },
          { label: 'Prestado', value: value.lent_cash },
          { label: 'Gastos', value: value.expenses },
        ],
      }
    }),
    // Una tarjeta por persona (la caja es suya, sirve en todas sus rutas): arriba la caja abierta y su cuenta en vivo,
    // luego las que ya se liquidaron ese día y al final lo que hizo en todo el día (todas sus cajas juntas).
    rows: computed(() => mineFirst(board.value?.rows ?? []).map((row) => {
      const open = row.open
      const last = row.closed.at(-1)
      const status = open
        ? { label: 'Caja abierta', tone: 'info' }
        : last ? (last.difference === 0 ? { label: 'Cuadrada', tone: 'success' } : { label: last.difference < 0 ? `Faltan ${money(-last.difference)}` : `Sobran ${money(last.difference)}`, tone: 'danger' })
          : { label: 'Sin caja', tone: 'neutral' }
      const totals = open?.totals
      const day = row.day
      return {
        key: row.user_id,
        ...row,
        title: row.user_id === auth.user?.id ? `${row.name} (tú)` : row.name,
        color: `--route-${row.color ?? 'emerald'}`,
        routesLabel: row.routes.length ? row.routes.map((item) => item.name).join(' · ') : 'Sin ruta asignada',
        status,
        openTitle: open ? `Caja abierta desde las ${time(open.opened_at)}` : '',
        openBy: open?.opened_by ? `La abrió ${open.opened_by}` : '',
        figures: totals ? [
          { label: 'Base', value: money(open.base_amount + (totals.top_ups ?? 0)) },
          { label: 'Recibió', value: money(totals.cash_collected) },
          { label: 'Prestó', value: money(totals.lent_cash) },
          { label: 'Gastó', value: money(totals.expenses) },
        ] : [],
        // Lo que debería tener en cada cuenta (efectivo y sus cuentas personales).
        accounts: (totals?.accounts ?? []).map((account) => ({ id: account.payment_method_id, label: account.is_system ? 'Efectivo' : account.name, value: money(account.expected), negative: account.expected < 0 })),
        others: totals?.other_collected ? `Además le pagaron ${money(totals.other_collected)} a cuentas del negocio (no pasa por su mano).` : '',
        toDeliver: open ? money(expectedOf(open)) : null,
        negative: open && expectedOf(open) < 0,
        closedText: 'Sin caja abierta: no puede cobrar, prestar ni gastar. Ábrela (puede ser con base en cero).',
        closed: row.closed.map((session) => ({
          id: session.id,
          label: `${time(session.opened_at)} – ${time(session.closed_at)}`,
          value: money(session.counted_cash ?? 0),
          badge: session.difference === 0 ? { label: 'Cuadró', tone: 'success' } : { label: session.difference < 0 ? `Faltaron ${money(-session.difference)}` : `Sobraron ${money(session.difference)}`, tone: 'danger' },
          to: { name: 'settlement-show', params: { id: session.id } },
        })),
        dayLabel: day && (row.closed.length + (open ? 1 : 0)) > 1
          ? `Todo el día (${row.closed.length + (open ? 1 : 0)} cajas): cobró ${money(day.cash_collected + (day.other_collected ?? 0))} · prestó ${money(day.lent_cash + (day.lent_other ?? 0))} · gastó ${money(day.expenses + (day.expenses_other ?? 0))}`
          : '',
        settleTo: open ? { name: 'settlement-show', params: { id: open.id } } : null,
      }
    })),
    ...openForm,
    ...topUpForm,
    startRowTopUp: (row) => topUpForm.startTopUp(row.open.id, row.hand_accounts, row.user_id === auth.user?.id ? '' : row.name),
    canOpenMine,
    openMine,
    historyTo: { name: 'settlement-history' },
  }
}
