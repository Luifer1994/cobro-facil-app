import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGetPaymentDay } from '@/modules/payments/composables/queries'
import { useAuthStore } from '@/modules/auth/store'
import { useCurrentPosition } from '@/composables/device'
import { useRefreshScreen } from '@/composables/query'
import { useOfflineMapArea } from '@/composables/map'
import { distance, money } from '@/lib/format'
import { optimizeRoute, straightDistance } from '@/lib/geo'
import { etaSeconds, streetRoute } from '@/lib/map'
import { isOnline } from '@/sync/network'
import { ARRIVAL_MAX_ACCURACY, ARRIVAL_METERS, REROUTE_METERS, ROUTE_NUMBERED_STOPS, STATE_NOTE } from '@/modules/payments/constants'

const minutes = (seconds) => `${Math.max(1, Math.round(seconds / 60))} min`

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
  const { day, isLoading } = useGetPaymentDay(here)
  const selectedId = ref(route.query.loan ? String(route.query.loan) : null)
  const focus = ref(null)
  const { refresh, refreshing, status } = useRefreshScreen()
  // El mapa de la zona de la ruta queda guardado en el celular para verlo sin señal.
  useOfflineMapArea(computed(() => [...(day.value?.pending ?? []), ...(day.value?.done ?? [])].map((item) => ({ lat: item.client.latitude, lng: item.client.longitude }))))


  // Punto desde el que se ordena: solo cambia al moverse REROUTE_METERS (no a cada lectura del GPS).
  const anchor = ref(null)
  watch(here, (value) => {
    if (value && (!anchor.value || straightDistance(anchor.value, value) > REROUTE_METERS)) anchor.value = { lat: value.lat, lng: value.lng }
  }, { immediate: true })

  const pending = computed(() => day.value?.pending ?? [])
  const located = computed(() => pending.value.filter((item) => item.client.latitude !== null).map((item) => ({ lat: item.client.latitude, lng: item.client.longitude, item })))
  // El orden más corto sin cruces desde donde está (se recalcula solo al moverse REROUTE_METERS o al cambiar la ruta).
  const ordered = computed(() => (anchor.value ? optimizeRoute(anchor.value, located.value) : located.value).map((point) => point.item))
  const visited = computed(() => (day.value?.done ?? []).filter((item) => item.client.latitude !== null))

  const currentIndex = computed(() => {
    const index = ordered.value.findIndex((item) => item.loan_id === selectedId.value)
    return index === -1 ? 0 : index
  })
  const next = computed(() => ordered.value[currentIndex.value] ?? null)
  const nextPoint = computed(() => (next.value ? { lat: next.value.client.latitude, lng: next.value.client.longitude } : null))

  // El tramo por las calles hasta la siguiente parada (con señal; sin ella, el último guardado).
  const leg = ref(null)
  watch([anchor, () => next.value?.loan_id, isOnline], async ([from]) => {
    leg.value = null
    // Sin señal streetRoute devuelve la última ruta guardada a ese cliente (si la hay).
    if (!from || !nextPoint.value) return
    const target = nextPoint.value
    const result = await streetRoute(from, target)
    if (result && nextPoint.value === target) leg.value = result
  }, { immediate: true })

  const metersToNext = computed(() => (here.value && nextPoint.value ? straightDistance(here.value, nextPoint.value) : null))
  const arrived = computed(() => metersToNext.value !== null && metersToNext.value <= ARRIVAL_METERS && (position.value?.accuracy ?? 0) <= ARRIVAL_MAX_ACCURACY)
  watch(() => (arrived.value ? next.value?.loan_id : null), (loanId) => {
    if (loanId) navigator.vibrate?.([120, 80, 120])
  })

  const stops = computed(() => [
    // Los visitados, chicos y en gris (✓ pagó, ! no pagó).
    ...visited.value.map((item) => ({
      id: item.loan_id,
      lat: item.client.latitude,
      lng: item.client.longitude,
      estado: item.visit.result === 'paid' ? 'done' : 'no-pago',
      label: item.visit.result === 'paid' ? '✓' : '!',
      small: true,
      title: `${item.client.name}: ${item.visit.result === 'paid' ? 'pagó' : 'no pagó'}`,
    })),
    // Las próximas paradas con su número; las demás, puntos chicos del color de su estado (sin número: no se amontonan).
    ...ordered.value.map((item, index) => {
      const upcoming = index >= currentIndex.value && index < currentIndex.value + ROUTE_NUMBERED_STOPS
      return {
        id: item.loan_id,
        lat: item.client.latitude,
        lng: item.client.longitude,
        estado: item.state,
        label: upcoming ? String(index + 1) : '',
        small: !upcoming,
        title: `${index + 1}. ${item.client.name}`,
      }
    }),
  ])

  // La línea fuerte: de donde estoy a la parada elegida (por las calles si hay) y las próximas en orden. Tenue: el resto.
  const pointOf = (item) => ({ lat: item.client.latitude, lng: item.client.longitude })
  const line = computed(() => {
    if (!next.value) return []
    const soon = ordered.value.slice(currentIndex.value + 1, currentIndex.value + ROUTE_NUMBERED_STOPS).map(pointOf)
    const toNext = leg.value?.path ?? [nextPoint.value]
    return [...(here.value ? [here.value] : []), ...toNext, ...soon]
  })
  const trail = computed(() => ordered.value.slice(currentIndex.value + ROUTE_NUMBERED_STOPS - 1).map(pointOf))

  const current = computed(() => {
    const item = next.value
    if (!item) return null
    const meters = leg.value?.meters ?? metersToNext.value
    const left = ordered.value.length
    return {
      ...item,
      number: currentIndex.value + 1,
      position: arrived.value
        ? 'Llegaste a la casa del cliente'
        : meters !== null ? `Siguiente · ${distance(meters)} · ${minutes(leg.value?.seconds ?? etaSeconds(meters))}` : `Parada ${currentIndex.value + 1} de ${left}`,
      arrived: arrived.value,
      amountLabel: money(item.to_collect_today),
      amountNote: item.overdue_count > 0 ? 'Cuota de hoy + atrasada' : 'Cuota de hoy',
      detail: [item.client.address, item.client.neighborhood].filter(Boolean).join(' · ') || item.code,
      note: [STATE_NOTE[item.state], item.overdue_count > 0 && `${item.overdue_count} ${item.overdue_count === 1 ? 'cuota atrasada' : 'cuotas atrasadas'}`].filter(Boolean).join(' · '),
      whatsappMessage: `Hola ${item.client.name.split(' ')[0]}, voy en camino a cobrar su cuota de ${money(item.to_collect_today)}.`,
      collectTo: { name: 'payments-collect', params: { loanId: item.loan_id } },
      noPayTo: { name: 'payments-collect', params: { loanId: item.loan_id }, query: { nopay: '1' } },
      directionsHref: `https://www.google.com/maps/dir/?api=1&destination=${item.client.latitude},${item.client.longitude}`,
      remaining: `Quedan ${left} por visitar · ${money(ordered.value.reduce((sum, row) => sum + row.to_collect_today, 0))} por cobrar`,
    }
  })

  const select = (id) => {
    if (!ordered.value.some((item) => item.loan_id === id)) return
    selectedId.value = id
    router.replace({ query: { ...route.query, loan: id } })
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
    stops,
    me: here,
    line,
    trail,
    arrived: computed(() => (arrived.value ? next.value?.loan_id : null)),
    selected: computed(() => current.value?.loan_id ?? null),
    focus,
    current,
    list: computed(() => ordered.value.map((item, index) => ({
      id: item.loan_id,
      number: index + 1,
      name: item.client.name,
      photo: item.client.photo_url,
      detail: `${money(item.to_collect_today)} · ${STATE_NOTE[item.state]}${item.distance_meters !== null ? ` · ${distance(item.distance_meters)}` : ''}`,
      active: item.loan_id === current.value?.loan_id,
    }))),
    title: computed(() => `${auth.activeRoute?.name ? `Ruta ${auth.activeRoute.name}` : 'Mi ruta'} · ${here.value ? 'más cerca primero' : 'mora primero'}`),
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
