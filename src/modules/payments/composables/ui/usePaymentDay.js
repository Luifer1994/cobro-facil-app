import { computed, ref, watch } from 'vue'
import { useGetPaymentDay } from '@/modules/payments/composables/queries'
import { PAYMENT_DAY_TABS } from '@/modules/payments/constants'
import { useCurrentPosition } from '@/composables/device'
import { useOfflineMapArea } from '@/composables/map'
import { distance, longDate, money, time } from '@/lib/format'
import { containsText } from '@/lib/utils'
import { validatePermissions } from '@/plugins/permissions'

const STATE_NOTE = { mora: 'En mora', atrasado: 'Atrasado', 'al-dia': 'Al día' }
const STEP = 20

/**
 * La ruta del día del cobrador: cuánto lleva cobrado de lo que toca, los pendientes (más cerca primero cuando hay GPS)
 * y los visitados (pagó o "no pagó"). Se refresca cada minuto y al llegar la ubicación.
 */
export const usePaymentDay = () => {
  const { position, denied } = useCurrentPosition()
  const here = computed(() => (position.value && !denied.value ? position.value : null))
  const { day, isLoading, refetch, notice } = useGetPaymentDay(here)
  // Con señal deja guardado el mapa de la zona de la ruta (Mi ruta se ve sin señal aunque no se haya abierto antes).
  useOfflineMapArea(computed(() => (day.value?.pending ?? []).map((item) => ({ lat: item.client.latitude, lng: item.client.longitude }))))
  const tab = ref('pending')
  const search = ref('')
  const shown = ref(STEP)
  watch([search, tab], () => { shown.value = STEP })

  let located = false
  watch(here, (value) => {
    if (!value || located) return
    located = true
    refetch()
  })

  const matches = (item) => !search.value.trim() || containsText(item.client.name, search.value) || containsText(item.code, search.value)

  const pending = computed(() => (day.value?.pending ?? []).filter(matches).map((item) => ({
    ...item,
    amountLabel: money(item.to_collect_today),
    detail: [item.client.address, item.client.neighborhood].filter(Boolean).join(' · ') || item.code,
    note: [
      STATE_NOTE[item.state],
      item.overdue_count > 0 && `${item.overdue_count} ${item.overdue_count === 1 ? 'cuota atrasada' : 'cuotas atrasadas'}`,
      item.distance_meters !== null && distance(item.distance_meters),
    ].filter(Boolean).join(' · '),
    collectTo: { name: 'payments-collect', params: { loanId: item.loan_id }, query: { from: '/collect' } },
    whatsappMessage: `Hola ${item.client.name.split(' ')[0]}, hoy le toca su cuota de ${money(item.to_collect_today)}.`,
    mapTo: item.client.latitude !== null ? { name: 'payments-map', query: { loan: item.loan_id } } : null,
  })))
  const visiblePending = computed(() => pending.value.slice(0, shown.value))

  const done = computed(() => (day.value?.done ?? []).filter(matches).map((item) => ({
    ...item,
    paid: item.visit.result === 'paid',
    amountLabel: item.visit.result === 'paid' ? money(item.visit.amount) : 'No pagó',
    detail: item.visit.result === 'paid' ? `${item.code} · pagó a las ${time(item.visit.at)}` : `${item.visit.reason} · ${time(item.visit.at)}`,
    showTo: validatePermissions('loans-show') ? { name: 'loans-show', params: { id: item.loan_id } } : null,
    // Hecho sin señal (o con señal mala) y todavía en el celular.
    syncLabel: item.visit.pending ? 'Sin subir' : '',
  })))

  return {
    loading: isLoading,
    // Sin ruta, sin señal la primera vez o falló la descarga: lo dice en vez de quedarse cargando.
    notice,
    retry: refetch,
    dateLabel: computed(() => longDate()),
    hero: computed(() => {
      const summary = day.value?.summary
      if (!summary) return null
      return {
        value: summary.collected,
        goal: summary.collected + summary.pending,
        note: `de ${money(summary.collected + summary.pending)} · ${summary.visited} de ${summary.visits} visitas`,
        split: [
          { label: 'Por cobrar', value: summary.pending },
          { label: 'Cobrado', value: summary.collected },
        ],
      }
    }),
    noPayLabel: computed(() => {
      const count = day.value?.summary.no_pay ?? 0
      return count ? `${count} no ${count === 1 ? 'pagó' : 'pagaron'}` : ''
    }),
    sortLabel: computed(() => (here.value ? 'Más cerca primero' : denied.value ? 'Sin GPS: primero los de mora' : 'Buscando tu ubicación…')),
    tabs: computed(() => PAYMENT_DAY_TABS.map((option) => ({ ...option, count: option.value === 'pending' ? day.value?.pending.length ?? 0 : day.value?.done.length ?? 0 }))),
    tab,
    search,
    pending: visiblePending,
    pendingTotal: computed(() => pending.value.length),
    hasMorePending: computed(() => shown.value < pending.value.length),
    showMorePending: () => { shown.value += STEP },
    mapAction: computed(() => ((day.value?.pending ?? []).some((item) => item.client.latitude !== null) ? { label: 'Ver en el mapa', to: { name: 'payments-map' }, icon: 'icon-[solar--map-linear]' } : null)),
    done,
    // Sin nada por cobrar: si ya visitó a todos, lo dice; si la ruta no tiene a quién cobrar, lleva a prestar.
    emptyPending: computed(() => {
      if (search.value.trim()) return { title: 'Sin resultados', text: 'Nadie por cobrar con ese nombre.' }
      if (day.value?.done.length) return { title: 'Nada por cobrar', text: 'Ya visitaste a todos los de hoy.' }
      const canLend = validatePermissions('loans-create')
      return {
        title: 'Hoy no hay a quién cobrar',
        text: canLend ? 'Cuando prestes, aquí aparecen las cuotas de cada día. Empieza con el primer crédito.' : 'Hoy nadie de la ruta tiene cuota.',
        action: canLend ? { label: 'Prestar', to: { name: 'loans-create', query: { from: '/collect' } }, icon: 'icon-[solar--hand-money-linear]' } : null,
      }
    }),
    headerAction: computed(() => (validatePermissions('loans-create') ? { label: 'Nuevo crédito', to: { name: 'loans-create', query: { from: '/collect' } }, icon: 'icon-[solar--hand-money-linear]' } : null)),
    listAction: computed(() => (validatePermissions('payments-list') ? { label: 'Pagos de hoy', to: { name: 'payments-list' }, icon: 'icon-[solar--bill-list-linear]' } : null)),
  }
}
