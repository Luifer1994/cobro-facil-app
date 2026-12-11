import { computed, onScopeDispose, reactive, ref, watch } from 'vue'
import { useAuthStore } from '@/modules/auth/store'
import { useGetBusinessDashboard } from '@/modules/dashboard/composables'
import { useGetCollectorTrail } from '@/modules/collectionRoutes/composables/queries'
import { connectRealtime } from '@/lib/realtime'
import { initials, money, relative } from '@/lib/format'

/** Sin posición nueva hace más de esto, sale "sin señal" (igual que GetDashboardService::STALE_MINUTES). */
const STALE_MS = 10 * 60_000

/**
 * Cobradores en vivo (docs/design-system: en-vivo): dónde va cada uno (color de su ruta), lo cobrado y las visitas de
 * hoy, quién está sin señal y el recorrido del día del elegido. Abre con lo último del panel y se mueve con Reverb
 * (`tenant.{id}.live`, evento position.updated) apenas cada celular sube su posición.
 */
export const useRouteLive = () => {
  const auth = useAuthStore()
  const routeFilter = ref(null)
  const { business, isLoading } = useGetBusinessDashboard(true, routeFilter)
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

  const select = (id) => {
    selectedId.value = id
    const collector = collectors.value.find((row) => row.id === id)
    if (collector?.position) focus.value = { ...collector.position }
  }

  return {
    loading: isLoading,
    routeChips: computed(() => [{ id: null, name: 'Todas las rutas' }, ...(business.value?.routes ?? [])].map((route) => ({ ...route, selected: route.id === routeFilter.value }))),
    setRoute: (id) => { routeFilter.value = id },
    stops: computed(() => collectors.value.filter((row) => row.position).map((row) => ({
      id: row.id,
      lat: row.position.lat,
      lng: row.position.lng,
      label: initials(row.name).slice(0, 2),
      title: row.name,
      color: row.offline ? '--map-done' : `--route-${row.color ?? 'emerald'}`,
    }))),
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
    backTo: { name: 'dashboard' },
  }
}
