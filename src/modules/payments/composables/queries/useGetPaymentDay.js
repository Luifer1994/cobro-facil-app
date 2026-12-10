import { computed, toValue } from 'vue'
import { useBusinessDay, useLocalQuery, useSyncStatus } from '@/sync/composables'
import { readPaymentDay } from '@/modules/payments/local'

/** Unos 10 m: así moverse un poco no recalcula la ruta a cada lectura del GPS. */
const round = (value) => Math.round(value * 10_000) / 10_000

/**
 * La ruta del día desde la base del celular (funciona sin señal y se actualiza sola al cobrar o al bajar cambios).
 * `position`: { lat, lng } (ref o getter) para ordenar por cercanía. `refetch` pide sincronizar ya.
 */
export const useGetPaymentDay = (position) => {
  const today = useBusinessDay()
  const { syncNow, syncing } = useSyncStatus()
  const { data, isLoading } = useLocalQuery(readPaymentDay, () => {
    const here = toValue(position)
    return { today: today.value, here: here ? { lat: round(here.lat), lng: round(here.lng) } : null }
  })
  return { day: data, isLoading, isFetching: computed(() => syncing.value), refetch: syncNow }
}
