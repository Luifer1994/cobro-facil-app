import { CommandError, commandsFor, enqueue } from '@/sync/outbox'
import { documentMessage, documentName, isDocument } from '@/lib/country'
import { normalizeDocument } from '@/lib/format'
import { compressImage } from '@/sync/files'
import { findClientByDocument, readClient } from '@/modules/clients/local'
import { CLIENT_COMMANDS } from '@/modules/clients/offline'

/** Las fotos que puede llevar un cliente (Client::PHOTOS del API). */
export const CLIENT_PHOTO_FIELDS = ['photo', 'document_photo', 'house_photo', 'business_photo']

const TEXT_FIELDS = ['document_number', 'name', 'phone', 'occupation', 'address', 'neighborhood', 'reference_name', 'reference_phone']

const clean = (value) => {
  if (value === undefined || value === null) return null
  const text = String(value).trim()
  return text === '' ? null : text
}

/**
 * Registrar o editar un cliente, con o sin señal. `editing` lo dice la pantalla: un cliente de otra ruta se puede editar
 * con señal y no está en la copia del celular (sin eso subiría como nuevo y el cambio se perdería). Revisa lo básico contra el celular (el
 * documento del país y que no sea de otro cliente) y sube con sus fotos; el servidor vuelve a validar.
 * `input`: lo de useClientDataForm (campos, fotos como File, `remove_<foto>` al editar). Devuelve { message, data }.
 */
export async function saveClient(db, { id, editing = false, ...input }, session) {
  const existing = await readClient(db, id)
  const updating = !!existing || editing
  const documentNumber = normalizeDocument(input.document_number)
  if (!isDocument(documentNumber)) throw new CommandError(`${documentMessage()}.`, { document_number: [`${documentMessage()}.`] })
  if (!clean(input.name)) throw new CommandError('Escribe el nombre del cliente.', { name: ['Escribe el nombre del cliente.'] })
  const owner = await findClientByDocument(db, documentNumber)
  if (owner && owner.id !== id) {
    const message = `Ya hay un cliente con ${documentName('ese')}.`
    throw new CommandError(message, { document_number: [message] })
  }

  const files = {}
  for (const field of CLIENT_PHOTO_FIELDS) {
    if (input[field] instanceof Blob) files[field] = await compressImage(input[field])
  }
  const hasLocation = input.latitude !== '' && input.latitude !== null && input.latitude !== undefined
  const payload = {
    ...Object.fromEntries(TEXT_FIELDS.map((field) => [field, clean(input[field])])),
    document_number: documentNumber,
    latitude: hasLocation ? Number(input.latitude) : null,
    longitude: hasLocation ? Number(input.longitude) : null,
    location_accuracy: hasLocation && input.location_accuracy !== '' ? Math.round(Number(input.location_accuracy)) || null : null,
    ...('is_blocked' in input ? { is_blocked: !!input.is_blocked } : {}),
    ...(updating ? Object.fromEntries(CLIENT_PHOTO_FIELDS.filter((field) => input[`remove_${field}`]).map((field) => [`remove_${field}`, true])) : {}),
  }
  const record = {
    ...(existing ?? (editing ? {} : { is_blocked: false, created_at: new Date().toISOString(), created_by: session.userName, created_by_id: session.userId })),
    ...payload,
    id,
    ...Object.fromEntries(CLIENT_PHOTO_FIELDS.filter((field) => payload[`remove_${field}`]).map((field) => [`${field}_url`, null])),
    pending_photos: Object.keys(files),
  }
  for (const field of CLIENT_PHOTO_FIELDS) delete record[`remove_${field}`]

  await enqueue(db, {
    type: updating ? CLIENT_COMMANDS.update : CLIENT_COMMANDS.create,
    entityId: id,
    payload,
    files,
    dependsOn: updating ? await commandsFor(db, [id]) : [],
    preview: { clients: [record] },
    label: record.name,
    routeId: session.routeId,
    userId: session.userId,
  })
  return { message: updating ? 'Cliente actualizado.' : `${record.name} quedó registrado.`, data: record }
}
