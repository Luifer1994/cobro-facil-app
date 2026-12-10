import { computed, toValue } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { paymentKeys } from '@/modules/payments/cache'
import { getPaymentDay } from '@/modules/payments/repositories'

/** La ruta del día. `position`: { lat, lng } (ref o getter) para ordenar por cercanía; se refresca cada minuto. */
export const useGetPaymentDay = (position) => {
  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: paymentKeys.day(),
    queryFn: () => {
      const here = toValue(position)
      return getPaymentDay(here ? { latitude: here.lat, longitude: here.lng } : {})
    },
    refetchInterval: 60_000,
  })
  return { day: data, isLoading, isFetching: computed(() => isFetching.value), refetch }
}
