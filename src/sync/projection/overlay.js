import { COMMAND_STATUS } from '@/sync/outbox'

/**
 * Lo pendiente encima de la copia del servidor. Cada registro lleva `_sync`:
 * undefined (ya está en el servidor) · 'pending' (guardado en el celular, por subir) · 'review' (el servidor no lo aceptó).
 * Así cualquier lista puede marcar "Sin subir" o "Para revisar" sin saber de la bandeja.
 */
export const SYNC_STATE = { pending: 'pending', review: 'review' }

const stateOf = (command) => (command.status === COMMAND_STATUS.pending ? SYNC_STATE.pending : SYNC_STATE.review)

/** Registros que los comandos crean o cambian en una tabla (su `preview`), marcados con su estado. */
export const previewsFor = (commands, table) => commands.flatMap((command) => (command.preview?.[table] ?? [])
  .map((record) => ({ ...record, _sync: stateOf(command), _command_id: command.id, _error: command.error ?? null })))

/**
 * Une la copia del servidor con lo pendiente. Un pendiente reemplaza al del servidor con el mismo id; uno "para revisar"
 * solo se agrega si el servidor no lo tiene (no tapa la versión buena).
 */
export function overlay(records, previews) {
  const byId = new Map(records.map((record) => [record.id, record]))
  for (const preview of previews) {
    if (preview._sync === SYNC_STATE.review && byId.has(preview.id)) continue
    byId.set(preview.id, byId.has(preview.id) ? { ...byId.get(preview.id), ...preview } : preview)
  }
  return [...byId.values()]
}

/** Solo los comandos por subir de un tipo (los que cambian saldos y estados en la pantalla). */
export const pendingOf = (commands, type) => commands.filter((command) => command.type === type && command.status === COMMAND_STATUS.pending)

/** Etiqueta y tono para una marca en la lista. */
export const syncBadge = (record) => {
  if (record?._sync === SYNC_STATE.pending) return { label: 'Sin subir', tone: 'warning', icon: 'icon-[solar--cloud-upload-linear]' }
  if (record?._sync === SYNC_STATE.review) return { label: 'Para revisar', tone: 'danger', icon: 'icon-[solar--danger-triangle-linear]' }
  return null
}
