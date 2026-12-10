import { toValue } from 'vue'
import { useBusinessDay, useLocalQuery } from '@/sync/composables'
import { readCollectorDay } from '@/modules/dashboard/local'

const round = (value) => Math.round(value * 10_000) / 10_000

/** El día del cobrador desde el celular. `position` (ref o getter) ordena los próximos por cercanía. */
export const useGetCollectorDay = (position, userId) => {
  const today = useBusinessDay()
  const { data, isLoading } = useLocalQuery(readCollectorDay, () => {
    const here = toValue(position)
    return { today: today.value, userId: toValue(userId), here: here ? { lat: round(here.lat), lng: round(here.lng) } : null }
  })
  return { collectorDay: data, isLoading }
}
