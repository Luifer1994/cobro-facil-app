import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGetPaymentDay } from '@/modules/payments/composables/queries'
import { useAuthStore } from '@/modules/auth/store'
import { useCurrentPosition } from '@/composables/device'
import { useRefreshScreen } from '@/composables/query'
import { distance, money } from '@/lib/format'

const STATE_NOTE = { mora: 'En mora', atrasado: 'Atrasado', 'al-dia': 'Al día' }

/**
 * La ruta del día sobre el mapa de la app: pines numerados en el orden de cobro (más cerca primero con GPS), el
 * cliente elegido en la hoja con cobrar, llamar y WhatsApp, y "Cómo llegar" para abrir la navegación del celular.
 * `?loan=` abre con ese cliente elegido. Comparte la consulta con "Cobrar hoy": al cobrar, el cliente sale del mapa.
 */
export const usePaymentMap = () => {
  const route = useRoute()
  const router = useRouter()
  const auth = useAuthStore()
  const { position, denied, locate } = useCurrentPosition()
  const here = computed(() => (position.value && !denied.value ? position.value : null))
  const { day, isLoading } = useGetPaymentDay(here)
  const selectedId = ref(route.query.loan ? String(route.query.loan) : null)
  const focus = ref(null)
  const { refresh, refreshing, status } = useRefreshScreen()

  const pending = computed(() => day.value?.pending ?? [])
  const located = computed(() => pending.value.filter((item) => item.client.latitude !== null))

  const stops = computed(() => located.value.map((item, index) => ({
    id: item.loan_id,
    lat: item.client.latitude,
    lng: item.client.longitude,
    estado: item.state,
    label: String(index + 1),
    title: `${index + 1}. ${item.client.name}`,
  })))

  const currentIndex = computed(() => {
    const index = located.value.findIndex((item) => item.loan_id === selectedId.value)
    return index === -1 ? 0 : index
  })
  const current = computed(() => {
    const item = located.value[currentIndex.value]
    if (!item) return null
    return {
      ...item,
      position: `Parada ${currentIndex.value + 1} de ${located.value.length}`,
      amountLabel: money(item.to_collect_today),
      detail: [item.client.address, item.client.neighborhood].filter(Boolean).join(' · ') || item.code,
      note: [
        STATE_NOTE[item.state],
        item.overdue_count > 0 && `${item.overdue_count} ${item.overdue_count === 1 ? 'cuota atrasada' : 'cuotas atrasadas'}`,
        item.distance_meters !== null && `a ${distance(item.distance_meters)}`,
      ].filter(Boolean).join(' · '),
      whatsappMessage: `Hola ${item.client.name.split(' ')[0]}, voy en camino a cobrar su cuota de ${money(item.to_collect_today)}.`,
      collectTo: { name: 'payments-collect', params: { loanId: item.loan_id } },
      directionsHref: `https://www.google.com/maps/dir/?api=1&destination=${item.client.latitude},${item.client.longitude}`,
    }
  })

  const select = (id) => {
    selectedId.value = id
    router.replace({ query: { ...route.query, loan: id } })
  }
  const step = (delta) => {
    const total = located.value.length
    if (!total) return
    select(located.value[(currentIndex.value + delta + total) % total].loan_id)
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
    selected: computed(() => current.value?.loan_id ?? null),
    focus,
    current,
    list: computed(() => located.value.map((item, index) => ({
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
    empty: computed(() => (pending.value.length ? { title: 'Nadie con pin', text: 'Los clientes por cobrar no tienen la ubicación de la casa.' } : { title: 'Nada por cobrar', text: 'Ya visitaste a todos los de hoy.' })),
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
