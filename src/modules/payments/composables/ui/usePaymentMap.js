import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGetPaymentDay } from '@/modules/payments/composables/queries'
import { useAuthStore } from '@/modules/auth/store'
import { useCurrentPosition } from '@/composables/device'
import { useRefreshScreen } from '@/composables/query'
import { useOfflineMapArea } from '@/composables/map'
import { distance, money } from '@/lib/format'
import { optimizeRoute, straightDistance } from '@/lib/geo'
import { distanceFromSnap, etaSeconds, snapToPath, streetRoute, streetRouteVia, upcomingTurns } from '@/lib/map'
import { isOnline } from '@/sync/network'
import { ARRIVAL_MAX_ACCURACY, ARRIVAL_METERS, REROUTE_METERS, ROUTE_NUMBERED_STOPS, ROUTE_TRAIL_FULL, ROUTE_TRAIL_STOPS, STATE_NOTE } from '@/modules/payments/constants'

const minutes = (seconds) => `${Math.max(1, Math.round(seconds / 60))} min`
const LIST_PAGE = 40

/**
 * "Mi ruta en el mapa" (docs/design-system: mi-ruta). Desde donde está el cobrador, los pendientes en el orden en que
 * conviene visitarlos (el más cercano, y desde ahí el siguiente más cercano) con la línea de la ruta; el tramo hasta la
 * siguiente parada va por las calles cuando hay señal (sin señal, recto). Los ya visitados quedan en gris (✓ pagó, ! no
 * pagó). Al llegar a la casa (a menos de ARRIVAL_METERS) la parada late, el celular vibra y la hoja lo dice.
 * `?loan=` abre con ese cliente elegido. Lee la base del celular: funciona sin señal y al cobrar el cliente sale del mapa.
 */
export const usePaymentMap = () => {
  const route = useRoute()
  const router = useRouter()
  const auth = useAuthStore()
  const { position, denied, locate } = useCurrentPosition({ watch: true })
  const here = computed(() => (position.value && !denied.value ? position.value : null))
  // Punto desde el que se ordena: solo cambia al moverse REROUTE_METERS (no a cada lectura del GPS). La ruta del día
  // también sale de aquí: leerla en cada paso gasta batería sin cambiar nada.
  const anchor = ref(null)
  watch(here, (value) => {
    if (value && (!anchor.value || straightDistance(anchor.value, value) > REROUTE_METERS)) anchor.value = { lat: value.lat, lng: value.lng }
  }, { immediate: true })
  const { day, isLoading, notice, refetch: retryRoute } = useGetPaymentDay(anchor)
  const selectedId = ref(route.query.loan ? String(route.query.loan) : null)
  const focus = ref(null)
  const listSize = ref(LIST_PAGE)
  const { refresh, refreshing, status } = useRefreshScreen()
  // El mapa de la zona de la ruta queda guardado en el celular para verlo sin señal.
  useOfflineMapArea(computed(() => [...(day.value?.pending ?? []), ...(day.value?.done ?? [])].map((item) => ({ lat: item.client.latitude, lng: item.client.longitude }))))

  const pending = computed(() => day.value?.pending ?? [])
  const located = computed(() => pending.value.filter((item) => item.client.latitude !== null).map((item) => ({ lat: item.client.latitude, lng: item.client.longitude, item })))
  // El orden más corto sin cruces desde donde está; sin GPS, desde el primero en "mora primero". Se recalcula solo si
  // se movió REROUTE_METERS o cambió quién falta (no con cada sincronización): la lista y el mapa no saltan solos.
  let memo = { key: '', value: [] }
  const ordered = computed(() => {
    const points = located.value
    const start = anchor.value ?? points[0] ?? null
    const key = `${start ? `${start.lat.toFixed(4)},${start.lng.toFixed(4)}` : ''}|${points.map((point) => point.item.loan_id).sort().join(',')}`
    if (key === memo.key) return memo.value
    // Las próximas (las que llevan número) siempre de la más cercana a la siguiente más cercana; el resto, sin cruces.
    const options = { keepNearest: ROUTE_NUMBERED_STOPS }
    const items = !start ? [] : anchor.value ? optimizeRoute(anchor.value, points, options) : [points[0], ...optimizeRoute(points[0], points.slice(1), options)]
    // Los datos de cada parada (monto, estado) sí se actualizan; el orden se guarda.
    memo = { key, value: items.map((point) => point.item) }
    return memo.value
  })
  const byLoan = computed(() => new Map(pending.value.map((item) => [item.loan_id, item])))
  const fresh = (item) => byLoan.value.get(item.loan_id) ?? item
  const visited = computed(() => (day.value?.done ?? []).filter((item) => item.client.latitude !== null))

  const currentIndex = computed(() => {
    const index = ordered.value.findIndex((item) => item.loan_id === selectedId.value)
    return index === -1 ? 0 : index
  })
  const next = computed(() => ordered.value[currentIndex.value] ?? null)
  const nextPoint = computed(() => (next.value ? { lat: next.value.client.latitude, lng: next.value.client.longitude } : null))

  // El tramo por las calles hasta la siguiente parada, con sus giros (con señal; sin ella, el último guardado). Se vuelve
  // a pedir cada ~11 m (como Voy Pa Esa): la indicación de giro siempre sale desde donde va. Mientras llega el nuevo se
  // sigue mostrando el anterior (si es a la misma parada), para que la línea y el giro no parpadeen.
  const legCell = computed(() => (here.value ? `${here.value.lat.toFixed(4)},${here.value.lng.toFixed(4)}` : anchor.value ? `a${anchor.value.lat},${anchor.value.lng}` : ''))
  const leg = ref(null)
  let legFor = null
  watch([legCell, () => next.value?.loan_id, isOnline], async () => {
    const target = nextPoint.value
    const from = here.value ?? anchor.value
    if (next.value?.loan_id !== legFor) leg.value = null
    legFor = next.value?.loan_id ?? null
    if (!from || !target) return
    const result = await streetRoute(from, target)
    if (result && nextPoint.value === target) leg.value = result
  }, { immediate: true })
  const turns = computed(() => (leg.value && here.value ? upcomingTurns(leg.value, here.value) : []))

  // Navegar (como Waze / Voy Pa Esa): el mapa inclinado, siguiendo y mirando hacia adelante. Se prende solo con el GPS;
  // el botón pasa a ver la ruta completa desde arriba y vuelve.
  const navigating = ref(true)

  const metersToNext = computed(() => (here.value && nextPoint.value ? straightDistance(here.value, nextPoint.value) : null))
  const arrived = computed(() => metersToNext.value !== null && metersToNext.value <= ARRIVAL_METERS && (position.value?.accuracy ?? 0) <= ARRIVAL_MAX_ACCURACY)
  watch(() => (arrived.value ? next.value?.loan_id : null), (loanId) => {
    if (loanId) navigator.vibrate?.([120, 80, 120])
  })

  // Las próximas paradas: marcadores con su número.
  const stops = computed(() => ordered.value.slice(currentIndex.value, currentIndex.value + ROUTE_NUMBERED_STOPS).map((item, offset) => ({
    id: item.loan_id,
    lat: item.client.latitude,
    lng: item.client.longitude,
    estado: fresh(item).state,
    label: String(currentIndex.value + offset + 1),
    title: `${currentIndex.value + offset + 1}. ${item.client.name}`,
  })))
  // El resto (pendientes y visitados) va dentro del mapa como puntos chicos del color de su estado: con miles de
  // clientes no se amontonan ni ponen lento el celular. Los visitados en gris.
  const STATE_COLOR = { 'al-dia': '--primary', atrasado: '--warning', mora: '--danger' }
  const points = computed(() => [
    ...visited.value.map((item) => ({ id: item.loan_id, lat: item.client.latitude, lng: item.client.longitude, color: '--map-done', kind: 'done' })),
    ...ordered.value.filter((_, index) => index < currentIndex.value || index >= currentIndex.value + ROUTE_NUMBERED_STOPS)
      .map((item) => ({ id: item.loan_id, lat: item.client.latitude, lng: item.client.longitude, color: STATE_COLOR[fresh(item).state] ?? '--primary', kind: fresh(item).state })),
  ])

  // Todo el recorrido va por las calles (como Voy Pa Esa), no en línea recta: la línea fuerte es el tramo hasta la
  // parada elegida (con sus giros) y de ahí por las próximas en orden; la tenue sigue por las demás. Los caminos de
  // varias paradas se piden solo cuando cambia el orden (no con cada paso). Sin señal: el último guardado, o recto.
  const pointOf = (item) => ({ lat: item.client.latitude, lng: item.client.longitude })
  const soonStops = computed(() => ordered.value.slice(currentIndex.value, currentIndex.value + ROUTE_NUMBERED_STOPS).map(pointOf))
  const trailStops = computed(() => {
    const from = currentIndex.value + ROUTE_NUMBERED_STOPS - 1
    const to = ordered.value.length <= ROUTE_TRAIL_FULL ? undefined : from + ROUTE_TRAIL_STOPS
    return ordered.value.slice(from, to).map(pointOf)
  })
  const soonRoute = ref(null)
  const trailRoute = ref(null)
  const keyOf = (points) => points.map((p) => `${p.lat.toFixed(5)},${p.lng.toFixed(5)}`).join('|')
  watch(() => keyOf(soonStops.value), async (key) => {
    const points = soonStops.value
    soonRoute.value = null
    const result = await streetRouteVia(points)
    if (result && keyOf(soonStops.value) === key) soonRoute.value = result
  }, { immediate: true })
  watch(() => keyOf(trailStops.value), async (key) => {
    const points = trailStops.value
    trailRoute.value = null
    const result = await streetRouteVia(points)
    if (result && keyOf(trailStops.value) === key) trailRoute.value = result
  }, { immediate: true })
  const line = computed(() => {
    if (!next.value) return []
    const toNext = leg.value?.path ?? [nextPoint.value]
    const soon = soonRoute.value?.path ?? soonStops.value
    return [...(here.value && !leg.value?.path ? [here.value] : []), ...toNext, ...soon]
  })
  const trail = computed(() => trailRoute.value?.path ?? trailStops.value)

  // Lo que falta hasta la casa del cliente por las calles (pegado al camino) y el tiempo: "338 m · 1 min", "1,2 km · 4 min".
  const remainingToNext = computed(() => {
    const path = leg.value?.path
    const onPath = path?.length > 1 && here.value ? distanceFromSnap(path, snapToPath(path, here.value), path.length - 1) : null
    const meters = onPath ?? leg.value?.meters ?? metersToNext.value
    if (meters === null || meters === undefined) return null
    const pace = leg.value?.meters ? leg.value.seconds / leg.value.meters : null
    return { meters, seconds: pace ? meters * pace : etaSeconds(meters) }
  })

  const current = computed(() => {
    const item = next.value
    if (!item) return null
    // Lo que falta por las calles desde donde va (pegado al camino); si no hay camino, en línea recta.
    const path = leg.value?.path
    const onPath = path?.length > 1 && here.value ? distanceFromSnap(path, snapToPath(path, here.value), path.length - 1) : null
    const meters = onPath ?? leg.value?.meters ?? metersToNext.value
    const pace = leg.value?.meters ? leg.value.seconds / leg.value.meters : null
    const left = ordered.value.length
    return {
      ...item,
      number: currentIndex.value + 1,
      position: arrived.value
        ? 'Llegaste a la casa del cliente'
        : meters !== null ? `Siguiente · ${distance(meters)} · ${minutes(pace ? meters * pace : etaSeconds(meters))}` : `Parada ${currentIndex.value + 1} de ${left}`,
      arrived: arrived.value,
      amountLabel: money(item.to_collect_today),
      amountNote: item.overdue_count > 0 ? 'Cuota de hoy + atrasada' : 'Cuota de hoy',
      detail: [item.client.address, item.client.neighborhood].filter(Boolean).join(' · ') || item.code,
      note: [STATE_NOTE[item.state], item.overdue_count > 0 && `${item.overdue_count} ${item.overdue_count === 1 ? 'cuota atrasada' : 'cuotas atrasadas'}`].filter(Boolean).join(' · '),
      whatsappMessage: `Hola ${item.client.name.split(' ')[0]}, voy en camino a cobrar su cuota de ${money(item.to_collect_today)}.`,
      // Desde la ruta: al cobrar o marcar "no pagó" se vuelve al mapa (que sigue con la siguiente más cercana).
      collectTo: { name: 'payments-collect', params: { loanId: item.loan_id }, query: { from: '/collect/map' } },
      noPayTo: { name: 'payments-collect', params: { loanId: item.loan_id }, query: { nopay: '1', from: '/collect/map' } },
      directionsHref: `https://www.google.com/maps/dir/?api=1&destination=${item.client.latitude},${item.client.longitude}`,
      remaining: `Quedan ${left} por visitar · ${money(ordered.value.reduce((sum, row) => sum + row.to_collect_today, 0))} por cobrar`,
    }
  })

  const select = (id) => {
    const item = ordered.value.find((row) => row.loan_id === id)
    if (!item) return
    selectedId.value = id
    router.replace({ query: { ...route.query, loan: id } })
    // El mapa va a la parada solo cuando la elige el usuario (no cuando el orden cambia solo).
    focus.value = { lat: item.client.latitude, lng: item.client.longitude }
    follow = false
  }
  // Elegida a mano (tocando una parada o con las flechas): se queda hasta cobrarla o marcar "no pagó". Este botón vuelve
  // a "la más cercana", que se recalcula sola mientras avanza.
  const followNearest = () => {
    selectedId.value = null
    const { loan, ...query } = route.query
    router.replace({ query })
    const first = ordered.value[0]
    if (first) focus.value = { lat: first.client.latitude, lng: first.client.longitude }
  }
  const step = (delta) => {
    const total = ordered.value.length
    if (!total) return
    select(ordered.value[(currentIndex.value + delta + total) % total].loan_id)
  }

  let follow = !selectedId.value
  const centerOn = (value) => {
    focus.value = { ...value }
    follow = false
  }
  watch(here, (value) => {
    if (value && follow) centerOn(value)
  })

  return {
    loading: isLoading,
    notice,
    retryRoute,
    stops,
    points,
    navigation: computed(() => navigating.value && !!here.value),
    // Hacia dónde mira el mapa al navegar: el camino por las calles; si aún no llega (o sin señal), recto a la parada.
    navPath: computed(() => leg.value?.path ?? (here.value && nextPoint.value ? [here.value, nextPoint.value] : null)),
    toggleNavigation: () => { navigating.value = !navigating.value },
    canNavigate: computed(() => !!here.value),
    // La indicación de giro: la de ahora (ícono, frase, distancia) y la siguiente para anticipar.
    turn: computed(() => (arrived.value ? null : turns.value[0] ?? null)),
    laterTurns: computed(() => (arrived.value ? [] : turns.value.slice(1, 3))),
    remainingLabel: computed(() => (remainingToNext.value ? `${distance(remainingToNext.value.meters)} · ${minutes(remainingToNext.value.seconds)}` : '')),
    arrivedText: computed(() => (arrived.value && next.value ? `Llegaste donde ${next.value.client.name.split(' ')[0]}` : '')),
    turnCollapsed: ref(false),
    me: here,
    line,
    trail,
    arrived: computed(() => (arrived.value ? next.value?.loan_id : null)),
    selected: computed(() => current.value?.loan_id ?? null),
    focus,
    current,
    // La lista muestra de a LIST_PAGE (con "Ver más"): con miles de paradas no se pinta todo de una vez.
    listMore: computed(() => ordered.value.length > listSize.value ? `Ver más (${ordered.value.length - listSize.value} restantes)` : ''),
    showMore: () => { listSize.value += LIST_PAGE },
    list: computed(() => ordered.value.slice(0, Math.max(listSize.value, currentIndex.value + 5)).map((item, index) => ({
      id: item.loan_id,
      number: index + 1,
      name: item.client.name,
      photo: item.client.photo_url,
      detail: `${money(fresh(item).to_collect_today)} · ${STATE_NOTE[fresh(item).state]}${item.distance_meters !== null ? ` · ${distance(item.distance_meters)}` : ''}`,
      active: item.loan_id === current.value?.loan_id,
    }))),
    title: computed(() => {
      const name = auth.activeRoute?.name ?? ''
      const routeName = !name ? 'Mi ruta' : /^ruta\b/i.test(name) ? name : `Ruta ${name}`
      return `${routeName} · ${here.value ? 'más cerca primero' : 'mora primero'}`
    }),
    missingNote: computed(() => {
      const missing = pending.value.length - located.value.length
      return missing > 0 ? `${missing} ${missing === 1 ? 'cliente no tiene' : 'clientes no tienen'} el pin de la casa: ${missing === 1 ? 'está' : 'están'} en "Cobrar hoy".` : ''
    }),
    // Ruta terminada (docs/design-system: mi-ruta) o nadie con pin.
    empty: computed(() => (pending.value.length
      ? { title: 'Nadie con pin', text: 'Los clientes por cobrar no tienen la ubicación de la casa.', done: false }
      : { title: '¡Ruta terminada!', text: 'Cobraste a todos los de hoy.', done: true })),
    finishTo: { name: 'payments-day' },
    backTo: { name: 'payments-day' },
    syncButton: computed(() => ({ label: status.label.value, tone: status.tone.value, busy: refreshing.value, offline: status.offline.value, pending: status.pending.value })),
    syncScreen: refresh,
    select,
    followNearest,
    // Hay una elegida a mano que no es la más cercana: se ofrece volver a la más cercana.
    // No está en la más cercana (cambió con las flechas o tocó otra en el mapa): se ofrece volver.
    pickedByHand: computed(() => currentIndex.value > 0),
    // Qué es cada color del mapa.
    legend: [
      { key: 'al-dia', label: 'Al día', color: 'var(--primary)' },
      { key: 'atrasado', label: 'Atrasado', color: 'var(--warning)' },
      { key: 'mora', label: 'Mora', color: 'var(--danger)' },
      { key: 'done', label: 'Visitado', color: 'var(--map-done)' },
    ],
    selectNext: () => step(1),
    selectPrev: () => step(-1),
    locateMe: () => {
      follow = true
      if (here.value) centerOn(here.value)
      locate()
    },
    locating: computed(() => !here.value && !denied.value),
  }
}
