import { computed, onScopeDispose, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/modules/auth/store'
import { useGetBusinessDashboard, useGetDayStops } from '@/modules/dashboard/composables'
import { DAY_STOP_STATUS } from '@/modules/collectionRoutes/constants'
import { useGetCollectorTrail } from '@/modules/collectionRoutes/composables/queries'
import { connectRealtime } from '@/lib/realtime'
import { initials, money, relative } from '@/lib/format'

/** Sin posición nueva hace más de esto, sale "sin señal" (igual que GetDashboardService::STALE_MINUTES). */
const STALE_MS = 10 * 60_000

/**
 * Cobradores en vivo (docs/design-system: en-vivo): dónde va cada uno (color de su ruta), lo cobrado y las visitas de
 * hoy, quién está sin señal y el recorrido del día del elegido. Debajo, las casas de los clientes que tocan hoy con cómo
 * van (pagó · no pagó · pendiente), filtrables por estado; al tocar una se ve quién es y cuánto pagó o debe. Abre con lo último del panel y se mueve con Reverb
 * (`tenant.{id}.live`, evento position.updated) apenas cada celular sube su posición.
 */
export const useRouteLive = () => {
  const auth = useAuthStore()
  // Abre en una ruta si llega ?route= (desde el detalle de la ruta).
  const { query } = useRoute()
  const routeFilter = ref(query.route ? String(query.route) : null)
  const { business, isLoading } = useGetBusinessDashboard(true, () => ({ route_id: routeFilter.value }))
  const { dayStops } = useGetDayStops(routeFilter)
  const statusFilter = ref(null)
  const selectedClientId = ref(null)
  const live = reactive({})
  const selectedId = ref(null)
  const showTrail = ref(false)
  const focus = ref(null)
  const now = ref(Date.now())
  const clock = setInterval(() => { now.value = Date.now() }, 30_000)
  onScopeDispose(() => clearInterval(clock))

  watch(() => auth.tenantId, (tenantId, _old, onCleanup) => {
    const echo = tenantId ? connectRealtime() : null
    if (!echo) return
    const channel = `tenant.${tenantId}.live`
    echo.private(channel).listen('.position.updated', (event) => {
      live[event.user_id] = { lat: Number(event.latitude), lng: Number(event.longitude), at: event.recorded_at }
    })
    onCleanup(() => echo.leave(channel))
  }, { immediate: true })

  const collectors = computed(() => (business.value?.collectors ?? []).map((collector) => {
    const fresh = live[collector.id]
    const position = fresh ?? collector.position
    const seenAt = fresh?.at ?? collector.seen_at
    const offline = !!seenAt && now.value - new Date(seenAt).getTime() > STALE_MS
    return { ...collector, position, seenAt, offline }
  }))

  const { trail } = useGetCollectorTrail(computed(() => (showTrail.value ? selectedId.value : null)))

  const clientStops = computed(() => (dayStops.value?.stops ?? []).filter((stop) => !statusFilter.value || stop.status === statusFilter.value))

  const select = (id) => {
    if (String(id).startsWith('c-')) {
      selectedClientId.value = String(id).slice(2)
      return
    }
    selectedClientId.value = null
    selectedId.value = id
    const collector = collectors.value.find((row) => row.id === id)
    if (collector?.position) focus.value = { ...collector.position }
  }

  return {
    loading: isLoading,
    routeChips: computed(() => [{ id: null, name: 'Todas las rutas' }, ...(business.value?.routes ?? [])].map((route) => ({ ...route, selected: route.id === routeFilter.value }))),
    setRoute: (id) => { routeFilter.value = id },
    // Las casas van dentro del mapa y agrupadas (burbujas con el número de casas; al acercarse, cada una con su color).
    points: computed(() => clientStops.value.map((stop) => ({
      id: `c-${stop.loan_id}`,
      lat: stop.lat,
      lng: stop.lng,
      kind: stop.status,
      color: DAY_STOP_STATUS[stop.status].color,
    }))),
    selectedPoint: computed(() => (selectedClientId.value ? `c-${selectedClientId.value}` : null)),
    // Encima, los cobradores.
    stops: computed(() => [
      ...collectors.value.filter((row) => row.position).map((row) => ({
      person: true,
      live: !row.offline,
      name: row.name.split(' ').slice(0, 2).join(' '),
      subtitle: row.seenAt ? (row.offline ? `sin señal ${relative(row.seenAt)}` : relative(row.seenAt)) : '',
      id: row.id,
      lat: row.position.lat,
      lng: row.position.lng,
      label: initials(row.name).slice(0, 2),
      title: row.name,
      color: row.offline ? '--map-done' : `--route-${row.color ?? 'emerald'}`,
    }))]),
    legend: computed(() => Object.entries(DAY_STOP_STATUS).map(([key, status]) => ({
      key,
      label: `${status.label} · ${dayStops.value?.counts?.[key] ?? 0}`,
      color: status.color,
      selected: statusFilter.value === key,
    }))),
    toggleStatus: (key) => { statusFilter.value = statusFilter.value === key ? null : key },
    clientCard: computed(() => {
      const stop = (dayStops.value?.stops ?? []).find((row) => row.loan_id === selectedClientId.value)
      if (!stop) return null
      const status = DAY_STOP_STATUS[stop.status]
      return {
        ...stop,
        badge: { label: stop.status === 'paid' ? `Pagó ${money(stop.amount)}` : stop.status === 'no_pay' ? 'No pagó' : `Debe hoy ${money(stop.amount)}`, tone: status.tone },
        detail: [stop.code, stop.reason].filter(Boolean).join(' · '),
        loanTo: { name: 'loans-show', params: { id: stop.loan_id } },
      }
    }),
    closeClient: () => { selectedClientId.value = null },
    selected: selectedId,
    focus,
    line: computed(() => (showTrail.value && trail.value.length > 1 ? trail.value : null)),
    totals: computed(() => {
      const today = business.value?.today
      return today ? { collected: money(today.collected), visits: `${today.visited} de ${today.visits}`, count: collectors.value.length } : null
    }),
    rows: computed(() => collectors.value.map((row) => ({
      id: row.id,
      name: row.name,
      detail: `${row.route} · ${row.offline ? `sin señal ${relative(row.seenAt)}` : row.seenAt ? relative(row.seenAt) : 'sin ubicación hoy'}`,
      amount: money(row.collected),
      visits: `${row.visited} cobros`,
      offline: row.offline,
      located: !!row.position,
      active: row.id === selectedId.value,
    }))),
    offlineAlerts: computed(() => collectors.value.filter((row) => row.offline).map((row) => ({ id: row.id, title: `${row.name.split(' ')[0]} sin señal ${relative(row.seenAt)}`, text: 'Sigue cobrando en el celular; verás sus cobros cuando vuelva la señal.' }))),
    liveCount: computed(() => collectors.value.filter((row) => row.position && !row.offline).length),
    showTrail,
    canTrail: computed(() => !!selectedId.value),
    toggleTrail: () => { showTrail.value = !showTrail.value },
    select,
  }
}
