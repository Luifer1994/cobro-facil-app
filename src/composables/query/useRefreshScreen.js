import { computed } from 'vue'
import { useIsFetching, useQueryClient } from '@tanstack/vue-query'
import { useNotify } from '@/composables/feedback'
import { useSyncStatus } from '@/sync/composables'

/**
 * El botón de sincronizar de la barra (va en todas las pantallas): sube lo que está en la bandeja, baja lo nuevo a
 * la base local y vuelve a pedir al API todo lo que se ve (las consultas activas), así todas las vistas quedan al día.
 * Con señal débil lo intenta igual. Sin red no pide nada: avisa que se está trabajando con lo guardado en el celular.
 */
export const useRefreshScreen = () => {
  const queryClient = useQueryClient()
  const fetching = useIsFetching()
  const status = useSyncStatus()
  const notify = useNotify()

  const refresh = async () => {
    if (status.offline.value && !status.weakSignal.value) {
      notify.warn('Sin conexión', 'Trabajas con lo guardado en el celular. Lo que registres se sube solo cuando vuelva la señal.')
      return
    }
    await status.syncNow()
    await queryClient.refetchQueries({ type: 'active' })
    if (status.offline.value) notify.warn('Se fue la señal', 'Sigues trabajando con lo guardado en el celular.')
    else if (status.lastError.value) notify.error('No pudimos sincronizar', status.lastError.value)
    else if (status.review.value) notify.warn('Hay cosas para revisar', 'Abre Sincronización para verlas.')
  }

  return {
    refresh,
    refreshing: computed(() => fetching.value > 0 || status.syncing.value),
    status,
  }
}
