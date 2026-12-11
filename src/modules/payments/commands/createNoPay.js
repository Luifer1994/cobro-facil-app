import { CommandError, commandsFor, enqueue } from '@/sync/outbox'
import { dateKey } from '@/lib/loan'
import { distanceMeters } from '@/lib/utils'
import { readLoan } from '@/modules/loans/local'
import { clientsById } from '@/modules/clients/local'
import { readSettings } from '@/modules/settings/local'
import { NO_PAY_REASON_LABEL } from '@/modules/payments/constants'
import { PAYMENT_COMMANDS } from '@/modules/payments/offline'

/**
 * "No pagó": la visita con su motivo, la nota (escrita o una rápida) y dónde estaba el cobrador. Si tocó una nota rápida
 * (`visitNoteId`), el servidor cuenta su uso para ordenarlas. Funciona sin señal.
 */
export async function createNoPay(db, { id, loanId, reason, note = null, visitNoteId = null, position = null }, session) {
  if (!NO_PAY_REASON_LABEL[reason]) throw new CommandError('Elige por qué no pagó.', { reason: ['Elige por qué no pagó.'] })
  const text = note?.trim() || null
  if (reason === 'other' && !text) throw new CommandError('Cuenta qué pasó.', { note: ['Cuenta qué pasó.'] })
  const now = new Date()
  const settings = await readSettings(db)
  const loan = await readLoan(db, loanId, { today: dateKey(now), overdueAfter: settings.overdue_after })
  if (!loan || loan.status !== 'active') throw new CommandError('Este crédito no está activo.')

  const client = (await clientsById(db, [loan.client_id])).get(loan.client_id) ?? {}
  const home = client.latitude != null ? { lat: Number(client.latitude), lng: Number(client.longitude) } : null
  const here = position ? { lat: position.lat, lng: position.lng } : null
  const recordedAt = now.toISOString()
  const payload = { loan_id: loan.id, reason, note: text, visit_note_id: visitNoteId, ...(here ? { latitude: here.lat, longitude: here.lng } : {}) }
  const record = {
    id,
    loan_id: loan.id,
    client_id: loan.client_id,
    collection_route_id: session.routeId,
    reason,
    reason_label: NO_PAY_REASON_LABEL[reason],
    note: text,
    latitude: here?.lat ?? null,
    longitude: here?.lng ?? null,
    distance_meters: here && home ? distanceMeters(here, home) : null,
    visited_by_id: session.userId,
    recorded_at: recordedAt,
  }

  await enqueue(db, {
    type: PAYMENT_COMMANDS.noPay,
    entityId: id,
    payload,
    dependsOn: await commandsFor(db, [loan.id, loan.client_id, visitNoteId]),
    preview: { visits: [record] },
    label: `${client.name ?? 'Cliente'} · ${NO_PAY_REASON_LABEL[reason].toLowerCase()}`,
    recordedAt,
    routeId: session.routeId,
    userId: session.userId,
  })

  return { message: `Visita guardada: ${NO_PAY_REASON_LABEL[reason].toLowerCase()}.`, data: record }
}
