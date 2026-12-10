import { onScopeDispose, ref, shallowRef, watch } from 'vue'
import { liveQuery } from 'dexie'
import { localDb } from '@/sync/db'

/**
 * Consulta reactiva a la base del celular: `query(db, args)` se vuelve a correr sola cuando cambian las tablas que lee
 * (lo guarda el cobrador o lo baja el pull) y cuando cambian `args` (getter con lo reactivo: id, filtros…).
 * Devuelve `data` (undefined mientras carga), `isLoading` y `error`.
 */
export const useLocalQuery = (query, args = () => null) => {
  const data = shallowRef(undefined)
  const isLoading = ref(true)
  const error = ref(null)
  let subscription = null

  const stop = watch([localDb, args], ([db, value]) => {
    subscription?.unsubscribe()
    subscription = null
    if (!db) {
      isLoading.value = false
      return
    }
    isLoading.value = data.value === undefined
    subscription = liveQuery(() => query(db, value)).subscribe({
      next: (result) => {
        data.value = result
        isLoading.value = false
        error.value = null
      },
      error: (reason) => {
        error.value = reason
        isLoading.value = false
        console.error('[local]', reason)
      },
    })
  }, { immediate: true, deep: true })

  onScopeDispose(() => {
    stop()
    subscription?.unsubscribe()
  })

  return { data, isLoading, error }
}
