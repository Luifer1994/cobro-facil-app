export const vueQueryConfig = {
  queryClientConfig: {
    defaultOptions: {
      queries: { staleTime: 5 * 60 * 1000, gcTime: 30 * 60 * 1000, retry: 1, refetchOnWindowFocus: false },
      // Las mutaciones corren siempre: las de la calle guardan en el celular (comandos) y no deben quedar en pausa sin
      // señal; las que necesitan el API fallan de una vez y la pantalla lo dice.
      mutations: { networkMode: 'always' },
    },
  },
}
