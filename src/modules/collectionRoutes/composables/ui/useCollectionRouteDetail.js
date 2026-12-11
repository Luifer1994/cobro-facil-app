import { computed, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/modules/auth/store'
import { useGetCollectionRouteById } from '@/modules/collectionRoutes/composables/queries'
import { useGetBusinessDashboard, useGetDayStops } from '@/modules/dashboard/composables'
import { ALERT_TONES, PORTFOLIO_STATES } from '@/modules/dashboard/constants'
import { DAY_STOP_STATUS, ROUTE_COLORS, ROUTE_DETAIL_TABS, ROUTE_STATUS } from '@/modules/collectionRoutes/constants'
import { money, moneyShort, number, relative } from '@/lib/format'
import { PAST_PRESETS, rangeLabel } from '@/lib/dates'
import { dateKey } from '@/lib/loan'
import { validatePermissions } from '@/plugins/permissions'

const pct = (value, goal) => (goal ? Math.min(100, Math.round((value / goal) * 100)) : 0)
const plural = (count, one, many) => `${number(count)} ${count === 1 ? one : many}`
const monthLabel = (key) => new Date(`${key}-01T12:00:00`).toLocaleDateString('es-CO', { month: 'short', year: '2-digit' })

/**
 * Detalle de una ruta (docs/design-system: ruta-detalle). Arriba quién la cobra, sus topes y el periodo (sin periodo,
 * todo; o Hoy, Esta semana, Este mes… o un rango). Las cifras del periodo (recaudado, prestado, gastos, utilidad) y las de
 * ahora (en la calle, clientes, mora), el recaudo por día, la cartera por estado, el mapa con los clientes de hoy, los
 * cobradores y lo que hay que revisar. Debajo, las pestañas Créditos · Cobros · Gastos de ESA ruta, por páginas (scroll
 * infinito en celular), con sus filtros y cada fila abre su detalle.
 * Las cifras y listados salen solo si el usuario trabaja en la ruta (activa y suya, o todas con routes-all-access).
 */
export const useCollectionRouteDetail = () => {
  const route = useRoute()
  const auth = useAuthStore()
  const id = computed(() => String(route.params.id))
  const { collectionRoute, isLoading } = useGetCollectionRouteById(id)
  const worksIn = computed(() => (auth.routes ?? []).some((item) => item.id === id.value))

  // --- Periodo ---
  const todayKey = dateKey(new Date())
  const period = ref(null)
  const isToday = computed(() => !!period.value && period.value.from === todayKey && period.value.to === todayKey)
  const periodName = computed(() => (!period.value ? 'en total' : isToday.value ? 'hoy' : rangeLabel(period.value).toLowerCase()))

  // --- Cifras (panel del negocio limitado a esta ruta) ---
  const seesBusiness = computed(() => worksIn.value && validatePermissions('dashboard-business'))
  const { business, isLoading: loadingBusiness, isFetching: fetchingBusiness } = useGetBusinessDashboard(seesBusiness, () => ({
    route_id: id.value,
    ...(!period.value ? { all: 1 } : isToday.value ? {} : { from: period.value.from, to: period.value.to }),
  }))

  // --- Mapa: los clientes de hoy ---
  const seesMap = validatePermissions('routes-live')
  const { dayStops } = seesMap ? useGetDayStops(id) : { dayStops: ref(null) }
  const statusFilter = ref(null)
  const selectedStopId = ref(null)

  // --- Pestañas ---
  const tabs = ROUTE_DETAIL_TABS.filter((tab) => validatePermissions(tab.permission))
  const tab = ref(route.query.tab && tabs.some((item) => item.value === route.query.tab) ? String(route.query.tab) : tabs[0]?.value ?? null)
  const counts = reactive({})
  watch(id, () => { Object.keys(counts).forEach((key) => { delete counts[key] }) })

  const info = computed(() => {
    const value = collectionRoute.value
    if (!value) return null
    const collectors = value.collectors ?? []
    return {
      ...value,
      dot: (ROUTE_COLORS.find((color) => color.value === value.color) ?? ROUTE_COLORS[0]).dot,
      status: value.is_active ? ROUTE_STATUS.active : ROUTE_STATUS.inactive,
      description: collectors.length ? `Cobra${collectors.length === 1 ? '' : 'n'}: ${collectors.map((user) => user.name).join(', ')}` : 'Sin cobrador asignado',
      caps: [
        { label: 'Tope por crédito', value: value.max_loan_amount ? money(value.max_loan_amount) : 'Sin tope' },
        { label: 'Tope en la calle', value: value.max_portfolio ? money(value.max_portfolio) : 'Sin tope' },
      ],
    }
  })

  const figures = computed(() => {
    const data = business.value
    if (!seesBusiness.value) return null
    if (!data) return { loading: loadingBusiness.value }
    const today = data.today
    const portfolio = data.portfolio
    const todayView = data.period?.today ?? false
    const allView = !!data.period?.all
    const since = allView ? new Date(`${data.period.from}T12:00:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }) : ''
    const maxPortfolio = collectionRoute.value?.max_portfolio ?? null
    return {
      loading: false,
      periodHeading: todayView ? 'Hoy' : allView ? `En total · desde el ${since}` : rangeLabel(period.value),
      hero: today && {
        label: todayView ? 'Recaudado hoy' : allView ? 'Recaudado en total' : `Recaudado · ${rangeLabel(period.value)}`,
        value: today.collected,
        goal: today.goal ?? undefined,
        note: todayView
          ? `de una meta de ${money(today.goal)} · ${today.visited} de ${today.visits} visitas`
          : allView
            ? `${plural(today.visited, 'crédito', 'créditos')} con cobro desde el ${since}`
            : `${plural(today.visited, 'crédito', 'créditos')} con cobro en ${plural(data.period.days, 'día', 'días')}`,
        split: todayView ? [{ label: 'Falta por cobrar', value: today.pending }] : [],
      },
      periodKpis: [
        today?.loaned && { key: 'loaned', label: 'Prestado', value: moneyShort(today.loaned.amount), icon: 'icon-[solar--hand-money-linear]', note: `${plural(today.loaned.count, 'crédito entregado', 'créditos entregados')}` },
        today && today.expenses !== null && today.expenses !== undefined && { key: 'expenses', label: 'Gastos', value: moneyShort(today.expenses), icon: 'icon-[solar--gas-station-linear]', note: 'lo que gastaron los cobradores' },
        data.month && {
          key: 'profit',
          label: data.month.all ? 'Utilidad total' : data.month.period ? 'Utilidad del periodo' : 'Utilidad del mes',
          value: moneyShort(data.month.profit),
          icon: 'icon-[solar--money-bag-linear]',
          trend: data.month.trend !== null && data.month.trend !== undefined && Math.abs(data.month.trend) <= 300 ? data.month.trend : undefined,
          note: data.month.all ? 'interés cobrado menos gastos' : `${data.month.period ? 'periodo anterior' : 'mes pasado a la fecha'}: ${moneyShort(data.month.previous ?? 0)}`,
        },
      ].filter(Boolean),
      // La cartera es de ahora mismo: no cambia con el periodo. Con tope, cuánto de él se usa.
      nowKpis: portfolio ? [
        { key: 'street', label: 'En la calle', value: moneyShort(portfolio.in_street), icon: 'icon-[solar--hand-money-linear]', note: maxPortfolio ? `${pct(portfolio.in_street, maxPortfolio)} % del tope de ${moneyShort(maxPortfolio)}` : `${plural(portfolio.active_loans, 'crédito activo', 'créditos activos')}`, progress: maxPortfolio ? pct(portfolio.in_street, maxPortfolio) : null },
        { key: 'clients', label: 'Clientes activos', value: number(portfolio.active_clients), icon: 'icon-[solar--users-group-rounded-linear]', note: `${plural(portfolio.active_loans, 'crédito activo', 'créditos activos')}` },
        { key: 'mora', label: 'En mora', value: number(portfolio.mora_count), icon: 'icon-[solar--danger-triangle-linear]', note: `${money(portfolio.mora_overdue)} sin pagar` },
      ] : [],
      dailyTitle: todayView ? 'Recaudo diario' : (data.daily ?? []).some((row) => row.month) ? 'Recaudo por mes' : 'Recaudo por día',
      dailySubtitle: todayView ? 'Últimos 15 días · hoy, en curso, en oro' : allView ? `Desde el ${since}` : rangeLabel(period.value),
      daily: (data.daily ?? []).map((row) => ({ label: row.month ? monthLabel(row.date) : row.date.slice(8), value: row.amount, current: row.today })),
      portfolioChart: portfolio && PORTFOLIO_STATES.map((state) => ({ label: state.label, value: portfolio.states[state.key].amount, count: portfolio.states[state.key].count, color: state.token })),
      portfolioTotal: portfolio ? moneyShort(portfolio.in_street) : '',
      collectorsSubtitle: todayView ? 'Lo cobrado hoy' : `Lo cobrado ${periodName.value}`,
      collectors: (data.collectors ?? []).map((collector) => ({
        ...collector,
        detail: collector.offline ? `sin señal ${relative(collector.seen_at)}` : collector.seen_at ? `visto ${relative(collector.seen_at)}` : 'sin ubicación hoy',
        amount: money(collector.collected),
        visits: plural(collector.visited, 'cobro', 'cobros'),
      })),
      alerts: (data.alerts ?? []).map((alert, index) => ({ key: `${alert.kind}-${index}`, ...alert, ...(ALERT_TONES[alert.kind] ?? ALERT_TONES.offline), to: alert.to ? { name: alert.to } : null })),
    }
  })

  const stops = computed(() => (dayStops.value?.stops ?? []).filter((stop) => stop.lat !== null && stop.lat !== undefined))

  return {
    loading: isLoading,
    notFound: computed(() => !isLoading.value && !collectionRoute.value),
    info,
    worksIn,
    // Sin señal el detalle no tiene cifras: se avisa.
    refreshing: fetchingBusiness,
    canUpdate: validatePermissions('routes-update'),
    editTo: computed(() => ({ name: 'routes-edit', params: { id: id.value } })),
    liveTo: computed(() => (seesMap && worksIn.value ? { name: 'routes-live', query: { route: id.value } } : null)),

    todayKey,
    presets: PAST_PRESETS,
    period,
    periodName,
    clearPeriod: () => { period.value = null },
    figures,

    seesMap: computed(() => seesMap && worksIn.value),
    points: computed(() => stops.value
      .filter((stop) => !statusFilter.value || stop.status === statusFilter.value)
      .map((stop) => ({ id: `c-${stop.loan_id}`, lat: stop.lat, lng: stop.lng, kind: stop.status, color: DAY_STOP_STATUS[stop.status].color }))),
    selectedPoint: computed(() => (selectedStopId.value ? `c-${selectedStopId.value}` : null)),
    legend: computed(() => Object.entries(DAY_STOP_STATUS).map(([key, status]) => ({
      key,
      label: `${status.label} · ${dayStops.value?.counts?.[key] ?? 0}`,
      color: status.color,
      selected: statusFilter.value === key,
    }))),
    toggleStatus: (key) => { statusFilter.value = statusFilter.value === key ? null : key },
    selectStop: (pointId) => { selectedStopId.value = String(pointId ?? '').replace(/^c-/, '') || null },
    stopCard: computed(() => {
      const stop = (dayStops.value?.stops ?? []).find((row) => row.loan_id === selectedStopId.value)
      if (!stop) return null
      const status = DAY_STOP_STATUS[stop.status]
      return {
        ...stop,
        badge: { label: stop.status === 'paid' ? `Pagó ${money(stop.amount)}` : stop.status === 'no_pay' ? 'No pagó' : `Debe hoy ${money(stop.amount)}`, tone: status.tone },
        detail: [stop.code, stop.reason].filter(Boolean).join(' · '),
        loanTo: validatePermissions('loans-show') ? { name: 'loans-show', params: { id: stop.loan_id } } : null,
      }
    }),
    closeStop: () => { selectedStopId.value = null },
    noStops: computed(() => !!dayStops.value && !stops.value.length),

    // Los asignados (si no se ven las cifras, solo los nombres).
    assigned: computed(() => (collectionRoute.value?.collectors ?? []).map((user) => ({ id: user.id, name: user.name }))),

    tabs: computed(() => tabs.map((item) => ({ value: item.value, label: item.label, count: counts[item.value] }))),
    tab,
    setCount: (key, total) => { counts[key] = total },
    routeId: id,
  }
}
