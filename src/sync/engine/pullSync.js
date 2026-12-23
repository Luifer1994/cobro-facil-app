import { getMeta, setMeta } from '@/sync/db'
import { dataTables } from '@/sync/registry'
import { setHolidays } from '@/lib/loan'
import { applyChanges, clearCopy } from '@/sync/engine/applyChanges'
import { pullPage } from '@/sync/engine/syncApi'

export const PULL_LIMIT = 500
/** Lo que bajaba antes de que el servidor dijera el alcance: la cartera de la ruta (SyncScope del API). */
const DEFAULT_SCOPE = 'route'

/** Carga los festivos guardados en el cálculo de cuotas (sirve sin señal). */
export async function loadHolidays(db) {
  const rows = await db.holidays.toArray()
  const byYear = new Map()
  rows.forEach((row) => {
    const year = Number(String(row.date).slice(0, 4))
    if (!byYear.has(year)) byYear.set(year, [])
    byYear.get(year).push(row)
  })
  byYear.forEach((list, year) => setHolidays(year, list))
}

/** Borra la copia para bajarla completa. Todo junto: si se corta la señal, al abrir se sabe que la ruta no está lista. */
const restartCopy = (db, routeId) => db.transaction('rw', [...dataTables().map((table) => db[table]), db.meta], async () => {
  await clearCopy(db)
  await setMeta(db, 'cursor', 0)
  await setMeta(db, 'route_id', routeId)
  await setMeta(db, 'bootstrapped', false)
})

/**
 * Baja los cambios desde el último cursor, página por página, hasta que no haya más. Cada página se guarda en una sola
 * transacción junto con su cursor: si se corta la señal a la mitad, sigue desde la última página guardada.
 * Si cambió la ruta activa, sus permisos cambiaron lo que puede ver (`scope`) o el servidor pide `reset`, borra la copia
 * (la bandeja no) y baja todo de nuevo.
 */
export async function pullChanges(db, { routeId, onProgress = () => {} }) {
  if ((await getMeta(db, 'route_id')) !== routeId) await restartCopy(db, routeId)
  let cursor = await getMeta(db, 'cursor', 0)
  let resets = 0
  let page = 0
  let rows = 0
  for (;;) {
    const data = await pullPage({ cursor, limit: PULL_LIMIT, routeId })
    const otherScope = !!data.scope && data.scope !== (await getMeta(db, 'scope', DEFAULT_SCOPE))
    if ((data.reset || otherScope) && cursor !== 0 && resets < 1) {
      resets += 1
      await restartCopy(db, routeId)
      cursor = 0
      continue
    }
    await db.transaction('rw', [...dataTables().map((table) => db[table]), db.meta], async () => {
      await applyChanges(db, data.changes, data.deletions)
      await setMeta(db, 'cursor', data.cursor)
      if (data.scope) await setMeta(db, 'scope', data.scope)
      await setMeta(db, 'last_pull_at', new Date().toISOString())
      if (data.server_time) await setMeta(db, 'server_time', data.server_time)
      // La caja abierta con la cuenta del servidor (todas sus rutas): base de "Mi caja".
      if ('my_box' in data) await setMeta(db, 'my_box', data.my_box ?? null)
    })
    if (data.changes?.holidays?.length) await loadHolidays(db)
    cursor = data.cursor
    page += 1
    rows += Object.values(data.changes ?? {}).reduce((sum, list) => sum + (list?.length ?? 0), 0) + (data.deletions?.length ?? 0)
    onProgress({ page, hasMore: !!data.has_more, firstSync: !(await getMeta(db, 'bootstrapped', false)) })
    if (!data.has_more) break
  }
  await setMeta(db, 'bootstrapped', true)
  return { rows }
}
