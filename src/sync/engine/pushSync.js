import { COMMAND_STATUS, filesOf, openCommands, removeCommand } from '@/sync/outbox'
import { dataTables } from '@/sync/registry'
import { applyChanges } from '@/sync/engine/applyChanges'
import { pushBatch } from '@/sync/engine/syncApi'

export const PUSH_BATCH = 25
/** Si el servidor pide reintentar tantas veces seguidas un mismo comando, se pasa a revisión para no frenar la fila. */
export const MAX_SERVER_RETRIES = 8
const MAX_BATCH_BYTES = 8 * 1024 * 1024

const fileBytes = (files) => Object.values(files).reduce((sum, file) => sum + (file.size ?? 0), 0)

/**
 * Marca bloqueados los que dependen de un rechazado o bloqueado, y suelta los que ya no (se reintentó y ya va a subir).
 * Devuelve los que sí pueden subir, en orden.
 */
async function readyCommands(db) {
  const all = await openCommands(db)
  const commands = all.filter((command) => command.status !== COMMAND_STATUS.rejected)
  const status = new Map(all.map((row) => [row.id, row.status]))
  const ready = []
  for (const command of commands) {
    const stuck = command.depends_on.find((id) => [COMMAND_STATUS.rejected, COMMAND_STATUS.blocked].includes(status.get(id)))
    if (stuck) {
      status.set(command.id, COMMAND_STATUS.blocked)
      if (command.status !== COMMAND_STATUS.blocked) await db.outbox.update(command.id, { status: COMMAND_STATUS.blocked, error: 'Depende de algo que el servidor no aceptó.' })
      continue
    }
    if (command.status === COMMAND_STATUS.blocked) {
      status.set(command.id, COMMAND_STATUS.pending)
      await db.outbox.update(command.id, { status: COMMAND_STATUS.pending, error: null })
    }
    ready.push(command)
  }
  return ready
}

/** Arma un lote: misma ruta, hasta 25 comandos y unos 8 MB de fotos. */
async function nextBatch(db, ready) {
  const routeId = ready[0].route_id
  const batch = []
  const filesByCommand = {}
  let bytes = 0
  for (const command of ready) {
    if (batch.length >= PUSH_BATCH || command.route_id !== routeId) break
    const files = command.files.length ? await filesOf(db, command) : {}
    const size = fileBytes(files)
    if (batch.length && bytes + size > MAX_BATCH_BYTES) break
    batch.push(command)
    if (command.files.length) filesByCommand[command.id] = files
    bytes += size
  }
  return { batch, filesByCommand, routeId }
}

/**
 * Sube la bandeja en lotes, en orden. Por cada respuesta:
 * aceptado o repetido → guarda la versión del servidor y saca el comando · rechazado → "Para revisar" ·
 * reintentar → se detiene (lo que sigue puede depender de ese) y el motor vuelve a intentar con espera.
 * Un error de red sale como excepción para que el motor espere y reintente.
 */
export async function pushOutbox(db) {
  let sent = 0
  const rejected = []
  const notices = []
  for (;;) {
    const ready = await readyCommands(db)
    if (!ready.length) return { sent, stalled: false, rejected, notices }
    const { batch, filesByCommand, routeId } = await nextBatch(db, ready)
    const { results = [] } = await pushBatch({ commands: batch, filesByCommand, routeId })
    const byId = new Map(results.map((result) => [result.id, result]))
    let stalled = false
    for (const command of batch) {
      const result = byId.get(command.id)
      if (!result || result.status === 'retry') {
        stalled = true
        const attempts = command.attempts + 1
        await db.outbox.update(command.id, attempts >= MAX_SERVER_RETRIES
          ? { status: COMMAND_STATUS.rejected, attempts, error: result?.message || 'El servidor no pudo guardarlo.', code: result?.code ?? null }
          : { attempts, error: result?.message ?? null })
        continue
      }
      await db.transaction('rw', [...dataTables().map((table) => db[table]), db.outbox, db.files], async () => {
        if (result.changes) await applyChanges(db, result.changes)
        if (result.status === 'rejected') {
          await db.outbox.update(command.id, { status: COMMAND_STATUS.rejected, error: result.message || 'El servidor no lo aceptó.', code: result.code ?? null })
          rejected.push({ id: command.id, type: command.type, label: command.label, message: result.message || 'El servidor no lo aceptó.' })
        } else {
          await removeCommand(db, command.id)
          sent += 1
          // Aceptado, pero quedó distinto a como se guardó (p. ej. el cliente ya existía): se le cuenta.
          if (result.notice) notices.push({ id: command.id, type: command.type, label: command.label, message: result.notice })
        }
      })
    }
    if (stalled) return { sent, stalled: true, rejected, notices }
  }
}
