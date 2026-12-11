import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/modules/auth/store'
import { useGetCashBoard } from '@/modules/cashSessions/composables/queries'
import { useOpenCashForm } from '@/modules/cashSessions/composables/forms'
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
  const openForm = useOpenCashForm({ onOpened: (session) => router.push({ name: 'settlement-show', params: { id: session.id } }) })
  const auth = useAuthStore()
  const route = useRoute()

  // Quien liquida también cobra o presta: necesita su propia caja en la ruta activa (aunque no esté asignado a ella).
  const myRow = computed(() => (board.value?.rows ?? []).find((row) => row.user_id === auth.user?.id && row.route_id === auth.activeRouteId) ?? null)
  const canOpenMine = computed(() => !!auth.activeRouteId && !myRow.value?.open)
  const openMine = () => openForm.startOpen(myRow.value ?? { user_id: auth.user?.id, name: auth.user?.name ?? 'Tú', route_id: auth.activeRouteId, route: auth.activeRoute?.name ?? '' })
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
    rows: computed(() => (board.value?.rows ?? []).map((row) => {
      const open = row.open
      const last = row.closed.at(-1)
      const status = open
        ? { label: 'Caja abierta', tone: 'info' }
        : last ? (last.difference === 0 ? { label: 'Cuadrada', tone: 'success' } : { label: last.difference < 0 ? `Faltan ${money(-last.difference)}` : `Sobran ${money(last.difference)}`, tone: 'danger' })
          : { label: 'Sin caja', tone: 'neutral' }
      const totals = open?.totals
      return {
        key: `${row.user_id}-${row.route_id}`,
        ...row,
        color: `--route-${row.color ?? 'emerald'}`,
        status,
        figures: totals ? [
          open && { label: 'Base', value: money(open.base_amount + (open.totals?.top_ups ?? 0)) },
          { label: 'Cobrado', value: money(totals.cash_collected) },
          { label: 'Prestó', value: money(totals.lent_cash) },
          { label: 'Gastos', value: money(totals.expenses) },
        ].filter(Boolean) : [],
        toDeliver: open ? money(expectedOf(open)) : null,
        negative: open && expectedOf(open) < 0,
        detail: open ? `Abierta desde ${time(open.opened_at)} · ${open.opened_by ?? ''}` : last ? `Liquidada a las ${time(last.closed_at)} · sin caja no puede cobrar, prestar ni gastar` : 'Sin caja abierta no puede cobrar, prestar ni gastar: ábrela (puede ser en cero).',
        closed: row.closed.map((session) => ({ id: session.id, label: `${time(session.opened_at)} – ${time(session.closed_at)}`, value: money(session.counted_cash ?? 0), difference: session.difference, to: { name: 'settlement-show', params: { id: session.id } } })),
        settleTo: open ? { name: 'settlement-show', params: { id: open.id } } : null,
      }
    })),
    ...openForm,
    canOpenMine,
    openMine,
  }
}
