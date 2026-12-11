import { dataTables } from '@/sync/registry'

/**
 * Guarda en la copia local lo que manda el servidor (`changes` de pull o de push). Nunca pisa una versión más nueva
 * con una más vieja: si llega tarde la respuesta de un push, el pull que ya pasó manda.
 */
export async function applyChanges(db, changes = {}, deletions = []) {
  const tables = dataTables()
  for (const [table, records] of Object.entries(changes)) {
    if (!tables.includes(table) || !Array.isArray(records) || !records.length) continue
    if (table === 'holidays') {
      await db.holidays.bulkPut(records)
      continue
    }
    const existing = await db[table].bulkGet(records.map((record) => record.id))
    const fresh = records.filter((record, index) => !existing[index] || (record.sync_version ?? 0) >= (existing[index].sync_version ?? 0))
    if (fresh.length) await db[table].bulkPut(fresh)
  }
  const byTable = new Map()
  for (const { table, id } of deletions) {
    if (!tables.includes(table)) continue
    if (!byTable.has(table)) byTable.set(table, [])
    byTable.get(table).push(id)
  }
  for (const [table, ids] of byTable) await db[table].bulkDelete(ids)
}

/** Vacía la copia local (no la bandeja): al cambiar de ruta o cuando el servidor pide empezar de nuevo. */
export const clearCopy = (db) => db.transaction('rw', dataTables().map((table) => db[table]), () => Promise.all(dataTables().map((table) => db[table].clear())))
