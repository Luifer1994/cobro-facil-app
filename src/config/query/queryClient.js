import { QueryCache } from '@tanstack/vue-query'
import { reportRequestError } from '@/lib/http'

export const vueQueryConfig = {
  queryClientConfig: {
    // Toda consulta que falla pasa por aquí: se avisa una vez y de forma clara (ver lib/http/requestErrors).
    queryCache: new QueryCache({
      onError: (error, query) => reportRequestError(error, { silent: !!query.meta?.silent }),
    }),
    defaultOptions: {
      queries: { staleTime: 5 * 60 * 1000, gcTime: 30 * 60 * 1000, retry: 1, refetchOnWindowFocus: false },
      // Las mutaciones corren siempre: las de la calle guardan en el celular (comandos) y no deben quedar en pausa sin
      // señal; las que necesitan el API fallan de una vez y la pantalla lo dice.
      mutations: { networkMode: 'always' },
    },
  },
}
