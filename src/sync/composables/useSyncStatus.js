import { computed } from 'vue'
import { COMMAND_STATUS } from '@/sync/outbox'
import { isOnline, network } from '@/sync/network'
import { syncNow, syncState } from '@/sync/engine'
import { useLocalQuery } from '@/sync/composables/useLocalQuery'

const countByStatus = async (db) => {
  const rows = await db.outbox.toArray()
  return {
    pending: rows.filter((row) => row.status === COMMAND_STATUS.pending).length,
    review: rows.filter((row) => row.status !== COMMAND_STATUS.pending).length,
  }
}

/**
 * El estado de sincronización en palabras: lo usan la píldora de la barra, el banner y la pantalla Sincronización.
 * tone: ok · warning · danger.
 */
export const useSyncStatus = () => {
  const { data: counts } = useLocalQuery(countByStatus)
  const pending = computed(() => counts.value?.pending ?? 0)
  const review = computed(() => counts.value?.review ?? 0)
  const offline = computed(() => !isOnline.value)

  const label = computed(() => {
    if (offline.value) return pending.value ? `Sin señal · ${pending.value} por subir` : 'Sin señal'
    if (syncState.bootstrapping) return `Preparando tu ruta… ${syncState.progress?.page ?? ''}`.trim()
    if (syncState.phase === 'pushing' && pending.value) return 'Subiendo…'
    if (review.value) return `${review.value} para revisar`
    if (pending.value) return `${pending.value} por subir`
    if (syncState.phase === 'paused') return 'Sesión vencida'
    return 'Al día'
  })

  const tone = computed(() => {
    if (review.value || syncState.phase === 'paused') return 'danger'
    if (offline.value || pending.value) return 'warning'
    return 'ok'
  })

  /** En el celular la píldora va compacta: un número y el ícono dicen lo mismo. */
  const short = computed(() => (review.value ? String(review.value) : pending.value ? String(pending.value) : ''))
  const icon = computed(() => {
    if (offline.value) return 'icon-[solar--cloud-x-linear]'
    if (review.value || syncState.phase === 'paused') return 'icon-[solar--danger-triangle-linear]'
    if (pending.value || ['pushing', 'pulling'].includes(syncState.phase)) return 'icon-[solar--cloud-upload-linear]'
    return 'icon-[solar--cloud-check-linear]'
  })

  return {
    short,
    icon,
    online: isOnline,
    offline,
    weakSignal: computed(() => network.device && !network.reachable),
    pending,
    review,
    label,
    tone,
    phase: computed(() => syncState.phase),
    syncing: computed(() => ['pushing', 'pulling'].includes(syncState.phase)),
    lastSyncAt: computed(() => syncState.lastSyncAt ?? network.lastContactAt),
    lastError: computed(() => syncState.lastError),
    nextRetryAt: computed(() => syncState.nextRetryAt),
    bootstrapping: computed(() => syncState.bootstrapping),
    ready: computed(() => syncState.ready),
    syncNow,
  }
}
