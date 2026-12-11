import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { useRouter } from 'vue-router'
import { forgetPushToken, takePushToken } from '@/lib/push'
import { clearStoredRoutes } from '@/lib/map'
import { logout, removeDevice } from '@/modules/auth/repositories'
import { useAuthStore } from '@/modules/auth/store'
import { useConfirmDialog } from '@/composables/feedback'
import { countOpen } from '@/sync/outbox'
import { deleteLocalDb, localDb } from '@/sync/db'
import { stopSync, syncNow } from '@/sync/engine'
import { validatePermissions } from '@/plugins/permissions'

/** Este celular deja de recibir las notificaciones de la cuenta. Nunca bloquea la salida. */
const forgetThisDevice = async () => {
  const token = takePushToken()
  if (!token) return
  await removeDevice(token).catch(() => {})
  await forgetPushToken().catch(() => {})
}

/**
 * Cierra la sesión aunque el API falle, y vacía la caché: el siguiente que entre no ve datos de otro negocio.
 * Con cosas sin subir no deja salir (se perderían cobros hechos en la calle): primero intenta subirlas; si no se puede,
 * avisa. Solo quien puede anular pagos puede forzar la salida y descartarlas. Al salir con todo subido se borra la base
 * del celular de esta cuenta.
 */
export const useLogout = () => {
  const auth = useAuthStore()
  const router = useRouter()
  const queryClient = useQueryClient()
  const { confirm } = useConfirmDialog()
  const identity = () => ({ tenantId: auth.tenantId, userId: auth.user?.id })

  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      await forgetThisDevice()
      return logout()
    },
    onSettled: async (_data, _error, { wipe } = {}) => {
      const { tenantId, userId } = identity()
      stopSync()
      auth.logout()
      queryClient.clear()
      clearStoredRoutes()
      if (wipe && tenantId && userId) await deleteLocalDb(tenantId, userId).catch(() => {})
      router.push({ name: 'login' })
    },
  })

  const pendingCount = async () => (localDb.value ? countOpen(localDb.value) : 0)

  const safeLogout = async () => {
    if (await pendingCount()) await syncNow().catch(() => {})
    const left = await pendingCount()
    if (!left) return mutate({ wipe: true })
    const force = validatePermissions('payments-void')
    const ok = await confirm({
      header: `Tienes ${left} ${left === 1 ? 'registro' : 'registros'} sin subir`,
      message: force
        ? 'Si sales ahora se borran del celular y no llegan al servidor. Conéctate y sincroniza antes de salir, o descártalos.'
        : 'Conéctate a internet para que suban antes de cerrar sesión. Si sales ahora se perderían.',
      acceptLabel: force ? 'Salir y descartarlos' : 'Entendido',
      rejectLabel: force ? 'Cancelar' : 'Cerrar',
      danger: force,
    })
    if (ok && force) mutate({ wipe: true })
  }

  return { logout: safeLogout, isPending }
}
