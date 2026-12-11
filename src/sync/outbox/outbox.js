import { COMMAND } from '@/sync/outbox/commandTypes'
import { uuidv7 } from '@/sync/outbox/uuid'

/**
 * La bandeja de salida: cada cosa que hace el cobrador es un comando (una intención: "pagó $50.000 al crédito X"),
 * no un estado. Se guarda con sus fotos en una sola transacción y sale en orden (el id es UUID v7).
 *
 * Estados: `pending` (por subir) · `rejected` (el servidor dijo que no: va a "Para revisar") ·
 * `blocked` (depende de uno rechazado). Lo que el servidor acepta se borra de la bandeja.
 *
 * `preview` es lo que el comando crea o cambia, con la forma del pull ({ payments: [registro] }): se muestra encima
 * de la copia local mientras no llega la versión del servidor.
 */
export const COMMAND_STATUS = { pending: 'pending', rejected: 'rejected', blocked: 'blocked' }

const OPEN = [COMMAND_STATUS.pending, COMMAND_STATUS.rejected, COMMAND_STATUS.blocked]

/** Copia plana: lo que llega de un formulario trae proxies de Vue que IndexedDB no puede guardar (DataCloneError). */
const plain = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)))

const listeners = new Set()

/** El motor escucha para subir apenas se guarda algo. */
export const onEnqueue = (callback) => {
  listeners.add(callback)
  return () => listeners.delete(callback)
}

/**
 * Guarda un comando y sus archivos. `files`: { campo: Blob | File }. `dependsOn`: ids de comandos que deben subir
 * antes (p. ej. el crédito antes que su primer pago). Devuelve el comando guardado.
 */
/** Comandos que crean algo con el id del celular: no se encolan dos veces con el mismo id. */
const CREATES = new Set([COMMAND.paymentCreate, COMMAND.paymentNoPay, COMMAND.expenseCreate, COMMAND.loanCreate, COMMAND.loanRenew, COMMAND.clientCreate, COMMAND.visitNoteCreate])

export async function enqueue(db, { type, entityId, payload, files = {}, dependsOn = [], preview = {}, label = '', recordedAt, routeId = null, userId = null }) {
  // Crear dos veces lo mismo (mismo id: dos toques, o una pantalla que no cambió el id) no encola otro: devuelve el que ya
  // está esperando. Ubicar o editar un cliente sí puede repetirse con el mismo id.
  if (CREATES.has(type)) {
    const waiting = await db.outbox.filter((row) => row.type === type && row.entity_id === entityId && row.status !== COMMAND_STATUS.rejected).first()
    if (waiting) return waiting
  }
  const id = uuidv7()
  const fileRows = Object.entries(files)
    .filter(([, blob]) => blob)
    .map(([field, blob]) => ({ id: uuidv7(), command_id: id, field, name: blob.name || `${field}.jpg`, type: blob.type || 'image/jpeg', blob }))
  const command = {
    id,
    type,
    entity_id: entityId,
    payload: plain(payload),
    files: fileRows.map(({ id: fileId, field }) => ({ id: fileId, field })),
    recorded_at: recordedAt ?? new Date().toISOString(),
    depends_on: [...new Set(dependsOn.filter(Boolean))],
    status: COMMAND_STATUS.pending,
    attempts: 0,
    error: null,
    code: null,
    preview: plain(preview),
    label,
    route_id: routeId,
    user_id: userId,
    created_at: new Date().toISOString(),
  }
  await db.transaction('rw', db.outbox, db.files, async () => {
    await db.outbox.add(command)
    if (fileRows.length) await db.files.bulkAdd(fileRows)
  })
  listeners.forEach((callback) => callback(command))
  return command
}

/** Comandos abiertos (por subir y para revisar), en el orden en que se hicieron. */
export const openCommands = (db) => db.outbox.where('status').anyOf(OPEN).sortBy('id')

/** Solo los que todavía se van a subir. */
export const pendingCommands = (db) => db.outbox.where('status').equals(COMMAND_STATUS.pending).sortBy('id')

/** Los que el servidor rechazó o quedaron bloqueados: "Para revisar". */
export const reviewCommands = (db) => db.outbox.where('status').anyOf(COMMAND_STATUS.rejected, COMMAND_STATUS.blocked).sortBy('id')

/** Ids de los comandos abiertos que crean o tocan esos registros (para armar `dependsOn`). */
export async function commandsFor(db, entityIds) {
  const ids = entityIds.filter(Boolean)
  if (!ids.length) return []
  const rows = await db.outbox.where('entity_id').anyOf(ids).toArray()
  return rows.filter((row) => OPEN.includes(row.status)).map((row) => row.id)
}

/** Archivos de un comando, como { campo: Blob }. */
export async function filesOf(db, command) {
  const rows = await db.files.where('command_id').equals(command.id).toArray()
  return Object.fromEntries(rows.map((row) => [row.field, new File([row.blob], row.name, { type: row.type })]))
}

/** Saca el comando y sus fotos (el servidor lo aceptó, o el administrador lo descartó). */
export const removeCommand = (db, id) => db.transaction('rw', db.outbox, db.files, async () => {
  await db.outbox.delete(id)
  await db.files.where('command_id').equals(id).delete()
})

/** Vuelve a intentar uno rechazado o bloqueado (p. ej. después de corregir el dato en el servidor). */
export async function retryCommand(db, id) {
  await db.outbox.update(id, { status: COMMAND_STATUS.pending, attempts: 0, error: null, code: null })
  listeners.forEach((callback) => callback({ id }))
}

export const countOpen = (db) => db.outbox.where('status').anyOf(OPEN).count()

/**
 * Fotos que quedaron sin su comando (p. ej. la app se cerró a mitad de algo): ocupan espacio y ya no van a subir.
 * Se borran al arrancar la sincronización. Devuelve cuántas borró.
 */
export async function removeOrphanFiles(db) {
  return db.transaction('rw', db.outbox, db.files, async () => {
    const commandIds = new Set(await db.outbox.toCollection().primaryKeys())
    const orphans = (await db.files.toArray()).filter((row) => !commandIds.has(row.command_id)).map((row) => row.id)
    if (orphans.length) await db.files.bulkDelete(orphans)
    return orphans.length
  })
}
