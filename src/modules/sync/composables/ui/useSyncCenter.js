import { computed } from 'vue'
import { useConfirmDialog, useNotify } from '@/composables/feedback'
import { useLocalQuery, useSyncStatus } from '@/sync/composables'
import { commandMeta } from '@/sync/registry'
import { COMMAND_STATUS, openCommands, removeCommand, retryCommand } from '@/sync/outbox'
import { network, simulateOffline } from '@/sync/network'
import { requireDb } from '@/sync/db'
import { relative, time } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'
import { LOCAL_DAYS, SYNC_STEPS } from '@/modules/sync/constants'

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`

/**
 * La pantalla Sincronización: qué está guardado en el celular esperando señal, qué rechazó el servidor ("Para revisar",
 * con reintentar o descartar) y el estado de la conexión. Descartar borra algo que el cobrador hizo en la calle: pide
 * confirmación y solo lo puede hacer quien puede anular pagos.
 */
export const useSyncCenter = () => {
  const status = useSyncStatus()
  const notify = useNotify()
  const { confirm } = useConfirmDialog()
  const { data: commands, isLoading } = useLocalQuery(openCommands)

  const toRow = (command) => {
    const meta = commandMeta(command.type) ?? { title: 'Registro', icon: 'icon-[solar--document-linear]' }
    const photos = command.files?.length ?? 0
    return {
      id: command.id,
      icon: meta.icon,
      title: [meta.title, command.label].filter(Boolean).join(' · '),
      subtitle: [time(command.recorded_at), photos && (photos === 1 ? 'con foto' : `${photos} fotos`), command.attempts > 0 && plural(command.attempts, 'intento', 'intentos')].filter(Boolean).join(' · '),
      error: command.error,
      blocked: command.status === COMMAND_STATUS.blocked,
    }
  }

  const pending = computed(() => (commands.value ?? []).filter((command) => command.status === COMMAND_STATUS.pending).map(toRow))
  const review = computed(() => (commands.value ?? []).filter((command) => command.status !== COMMAND_STATUS.pending).map(toRow))

  return {
    loading: isLoading,
    pending,
    review,
    steps: SYNC_STEPS,
    simulated: computed({ get: () => network.simulatedOffline, set: simulateOffline }),
    statusCard: computed(() => {
      if (status.offline.value) {
        return {
          tone: 'warning',
          icon: 'icon-[solar--cloud-x-linear]',
          title: status.weakSignal.value ? 'Señal débil' : 'Esperando señal',
          text: status.pending.value ? `${plural(status.pending.value, 'registro', 'registros')} por subir. Sigue trabajando: suben solos.` : 'Todo lo que hagas se guarda en el celular.',
        }
      }
      if (status.syncing.value) return { tone: 'info', icon: 'icon-[solar--cloud-upload-linear]', title: status.bootstrapping.value ? 'Preparando tu ruta' : 'Sincronizando…', text: status.label.value }
      if (status.lastError.value) return { tone: 'danger', icon: 'icon-[solar--danger-triangle-linear]', title: 'No pudimos sincronizar', text: status.lastError.value }
      if (status.pending.value) return { tone: 'warning', icon: 'icon-[solar--cloud-upload-linear]', title: `${plural(status.pending.value, 'registro', 'registros')} por subir`, text: 'Se suben en orden en unos segundos.' }
      return { tone: 'success', icon: 'icon-[solar--cloud-check-linear]', title: 'Todo sincronizado', text: status.lastSyncAt.value ? `Último envío ${relative(status.lastSyncAt.value)}.` : 'El celular está al día con el servidor.' }
    }),
    pendingBadge: computed(() => (status.pending.value ? `${status.pending.value} por subir` : '')),
    syncing: status.syncing,
    canSync: computed(() => !status.offline.value || status.weakSignal.value),
    syncNow: status.syncNow,
    footer: computed(() => `${status.lastSyncAt.value ? `Último envío completo: ${relative(status.lastSyncAt.value)}` : 'Aún sin sincronizar'} · Datos guardados para ${LOCAL_DAYS} días`),
    canDiscard: validatePermissions('payments-void'),
    retry: async (row) => {
      await retryCommand(requireDb(), row.id)
      notify.info('Lo volvemos a intentar', 'Si el problema sigue, el motivo vuelve a aparecer aquí.')
    },
    discard: async (row) => {
      const ok = await confirm({
        header: 'Descartar este registro',
        message: `"${row.title}" se borra del celular y no llega al servidor. Hazlo solo si ya lo registraste de otra forma.`,
        acceptLabel: 'Descartar',
        danger: true,
      })
      if (!ok) return
      await removeCommand(requireDb(), row.id)
      notify.success('Registro descartado')
    },
  }
}
