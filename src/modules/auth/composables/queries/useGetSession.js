import { useQuery } from '@tanstack/vue-query'
import { authKeys } from '@/modules/auth/cache'
import { getSession } from '@/modules/auth/repositories'

const EVERY_FIVE_MINUTES = 5 * 60 * 1000

/** Perfil de `auth/me`: se vuelve a pedir al volver a la app, al recuperar la señal y cada 5 minutos. */
export const useGetSession = (enabled) => {
  const { data, refetch } = useQuery({
    queryKey: authKeys.session,
    queryFn: async () => (await getSession()).data,
    enabled,
    staleTime: 30 * 1000,
    refetchInterval: EVERY_FIVE_MINUTES,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: false,
  })
  return { session: data, refetch }
}
