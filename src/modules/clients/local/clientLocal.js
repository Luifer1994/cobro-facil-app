import { normalizeDocument } from '@/lib/format'
import { openCommands } from '@/sync/outbox'
import { overlay, previewsFor } from '@/sync/projection'
import { localPage, matchesSearch } from '@/lib/query'
import { documentName } from '@/lib/country'

/**
 * Clientes de la copia local con lo pendiente encima (creados o editados sin señal). Es el "repository" local del
 * módulo: las queries leen de aquí cuando la pantalla funciona sin conexión.
 */
export async function readClients(db) {
  const [base, commands] = await Promise.all([db.clients.toArray(), openCommands(db)])
  return overlay(base, previewsFor(commands, 'clients'))
}

export async function readClient(db, id) {
  const [base, commands] = await Promise.all([db.clients.get(id), openCommands(db)])
  return overlay(base ? [base] : [], previewsFor(commands, 'clients').filter((client) => client.id === id))[0] ?? null
}

/** Mapa id → cliente (para pintar listas de créditos y pagos sin buscar uno por uno). */
export async function clientsById(db, ids) {
  const unique = [...new Set(ids.filter(Boolean))]
  const [rows, commands] = await Promise.all([db.clients.bulkGet(unique), openCommands(db)])
  const merged = overlay(rows.filter(Boolean), previewsFor(commands, 'clients').filter((client) => unique.includes(client.id)))
  return new Map(merged.map((client) => [client.id, client]))
}

export async function findClientByDocument(db, documentNumber) {
  const wanted = normalizeDocument(documentNumber)
  if (!wanted) return null
  const [base, commands] = await Promise.all([db.clients.where('document_number').equals(wanted).first(), openCommands(db)])
  const pending = previewsFor(commands, 'clients').find((client) => client.document_number === wanted)
  return pending ?? base ?? null
}

/** Clientes por páginas como GET clients/get-all (búsqueda por nombre, cédula o celular; `blocked` 1/0). */
export async function readClientPage(db, { search = '', blocked = null, score = null, page = 1, limit = 10 } = {}) {
  const rows = (await readClients(db))
    .filter((client) => blocked === null || blocked === undefined || blocked === '' || Boolean(Number(blocked)) === Boolean(client.is_blocked))
    .filter((client) => !score || (score === 'new' ? !client.pay_score : client.pay_score === score))
    .filter((client) => matchesSearch(search, client.name, client.document_number, client.phone))
    .sort((a, b) => String(a.name).localeCompare(String(b.name)))
  return localPage(rows, { page, limit })
}

/**
 * Busca por cédula: primero en el celular (también los registrados sin señal); si no está y hay `remote`, pregunta al
 * API. Lanza { response: { status: 404 } } si no existe en ninguno, como el API.
 */
export async function lookupClientByDocument(db, documentNumber, remote = null) {
  const local = await findClientByDocument(db, documentNumber)
  if (local) return local
  if (remote) return remote(documentNumber)
  throw Object.assign(new Error(`No hay un cliente con ${documentName('ese')}.`), { response: { status: 404 } })
}
