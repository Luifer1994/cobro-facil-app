import { CommandError, commandsFor, enqueue } from '@/sync/outbox'
import { readClient } from '@/modules/clients/local'
import { CLIENT_COMMANDS } from '@/modules/clients/offline'

/** Más impreciso que esto no sirve para encontrar la casa (igual que SaveLocationClientService::MAX_ACCURACY). */
export const HOUSE_MAX_ACCURACY = 100

/**
 * Guarda la ubicación del celular como la casa del cliente que todavía no tiene pin (desde el cobro, con o sin señal).
 * Desde ya sale en el mapa de la ruta; el servidor no la pisa si otro ya la marcó.
 */
export async function saveClientLocation(db, { clientId, latitude, longitude, accuracy = null }, session) {
  const client = await readClient(db, clientId)
  if (!client) throw new CommandError('No encontramos este cliente.')
  if (client.latitude != null) throw new CommandError(`${client.name} ya tiene la casa marcada. Para moverla, edita el cliente.`)
  const precision = accuracy == null ? null : Math.round(accuracy)
  if (precision !== null && precision > HOUSE_MAX_ACCURACY) {
    throw new CommandError(`El GPS está impreciso (± ${precision} m). Espera unos segundos al aire libre e intenta de nuevo.`)
  }
  const location = { latitude, longitude, location_accuracy: precision }
  await enqueue(db, {
    type: CLIENT_COMMANDS.locate,
    entityId: client.id,
    payload: location,
    dependsOn: await commandsFor(db, [client.id]),
    preview: { clients: [{ ...client, ...location }] },
    label: `Casa de ${client.name}`,
    routeId: session.routeId,
    userId: session.userId,
  })
  return { message: `Casa de ${client.name} guardada: ya sale en el mapa.`, data: location }
}
