import { pushPositions } from '@/sync/engine'

/** Lote máximo que acepta sync/positions. */
export const POSITIONS_BATCH = 500

/**
 * Sube el rastro guardado en el celular, en orden y por lotes; borra lo que el servidor confirmó. Corre dentro del ciclo
 * de sincronización (addSyncTask): sin señal espera, al volver sube todo el recorrido.
 */
export async function uploadPositions({ db, routeId }) {
  for (;;) {
    const rows = await db.positions.orderBy('recorded_at').limit(POSITIONS_BATCH).toArray()
    if (!rows.length) return
    try {
      await pushPositions({ positions: rows, routeId })
    } catch (error) {
      // Un lote que el servidor no acepta (422) nunca va a pasar: se descarta para no frenar la sincronización.
      if (error?.response?.status !== 422) throw error
    }
    await db.positions.bulkDelete(rows.map((row) => row.id))
    if (rows.length < POSITIONS_BATCH) return
  }
}
