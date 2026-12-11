import { dataOf, http } from '@/lib/http'

/** Las llamadas del motor. Con tiempo límite: con señal mala es mejor fallar rápido y reintentar que colgarse. */
export const SYNC_TIMEOUTS = { ping: 5_000, pull: 10_000, push: 20_000, pushWithFiles: 60_000, positions: 15_000 }

const routeHeader = (routeId) => (routeId ? { 'X-Route-ID': routeId } : {})

export const pingServer = () => dataOf(http.get('sync/ping', { timeout: SYNC_TIMEOUTS.ping }))

/** Una página de cambios desde `cursor`. */
export const pullPage = ({ cursor, limit, routeId }) => dataOf(http.get('sync/pull', {
  params: { cursor, limit },
  timeout: SYNC_TIMEOUTS.pull,
  headers: routeHeader(routeId),
}))

/**
 * Sube un lote. Sin fotos va como JSON; con fotos, multipart: `commands` (JSON) y `files[<comando>][<campo>]`.
 * `filesByCommand`: { [commandId]: { campo: File } }.
 */
export function pushBatch({ commands, filesByCommand = {}, routeId }) {
  const body = commands.map(({ id, type, entity_id, payload, recorded_at, depends_on, offline }) => ({ id, type, entity_id, payload, recorded_at, depends_on, offline: offline ?? null }))
  const entries = Object.entries(filesByCommand).flatMap(([commandId, files]) => Object.entries(files).map(([field, file]) => [commandId, field, file]))
  const headers = routeHeader(routeId)
  if (!entries.length) return dataOf(http.post('sync/push', { commands: body }, { timeout: SYNC_TIMEOUTS.push, headers }))
  const form = new FormData()
  form.append('commands', JSON.stringify(body))
  entries.forEach(([commandId, field, file]) => form.append(`files[${commandId}][${field}]`, file, file.name))
  return dataOf(http.post('sync/push', form, { timeout: SYNC_TIMEOUTS.pushWithFiles, headers }))
}

export const pushPositions = ({ positions, routeId }) => dataOf(http.post('sync/positions', { positions }, {
  timeout: SYNC_TIMEOUTS.positions,
  headers: routeHeader(routeId),
}))
