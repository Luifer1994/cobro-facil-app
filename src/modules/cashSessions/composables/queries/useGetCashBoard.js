import { computed, toValue } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { cashSessionKeys } from '@/modules/cashSessions/cache'
import { getCashBoard } from '@/modules/cashSessions/repositories'

/** Tablero de liquidación de un día (`date` ref o getter, Y-m-d; vacío es hoy). Se refresca cada minuto. */
export const useGetCashBoard = (date) => {
  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: computed(() => cashSessionKeys.board(toValue(date))),
    queryFn: () => getCashBoard(toValue(date) ? { date: toValue(date) } : {}),
    refetchInterval: 60_000,
  })
  return { board: data, isLoading, isFetching, refetch }
}
