import { CommandError, commandsFor, enqueue } from '@/sync/outbox'
import { assertCashOpen } from '@/modules/cashSessions/local'
import { compressImage } from '@/sync/files'
import { allocatePayment, dateKey } from '@/lib/loan'
import { distanceMeters } from '@/lib/utils'
import { money } from '@/lib/format'
import { readLoan } from '@/modules/loans/local'
import { clientsById } from '@/modules/clients/local'
import { readSettings } from '@/modules/settings/local'
import { readUsableMethods } from '@/modules/paymentMethods/local'
import { PAYMENT_COMMANDS } from '@/modules/payments/offline'

/**
 * Registrar un pago, con o sin señal: valida contra la copia local (crédito activo, no pasa el saldo, medio activo),
 * lo reparte en las cuotas como el servidor y lo pone en la bandeja con su foto y la hora real. El servidor vuelve a
 * validar al subir. `session`: { routeId, userId, userName }. Devuelve { message, data: pago } como el API.
 */
export async function createPayment(db, { id, groupId = null, loanId, amount, methodId, evidence = null, note = null, position = null }, session) {
  await assertCashOpen(db, session)
  const now = new Date()
  const today = dateKey(now)
  const settings = await readSettings(db)
  const loan = await readLoan(db, loanId, { today, overdueAfter: settings.overdue_after })
  if (!loan) throw new CommandError('No encontramos este crédito en la ruta en la que trabajas.')
  if (loan.status !== 'active') throw new CommandError(`El crédito ${loan.code ?? ''} no está activo: no se le puede cobrar.`)
  const value = Math.round(Number(amount) || 0)
  if (value <= 0) throw new CommandError('Escribe cuánto pagó.', { amount: ['Escribe cuánto pagó.'] })
  if (value > loan.balance) throw new CommandError(`Debe ${money(loan.balance)}: no puede pagar más que el saldo.`, { amount: [`Debe ${money(loan.balance)}.`] })
  const method = (await readUsableMethods(db, { userId: session.userId, purpose: 'collect' })).find((row) => row.id === methodId)
  if (!method) throw new CommandError('Ese medio de pago no está activo o no lo tienes asignado.', { payment_method_id: ['Elige cómo pagó.'] })

  const client = (await clientsById(db, [loan.client_id])).get(loan.client_id) ?? loan.client ?? {}
  const home = client.latitude != null ? { lat: Number(client.latitude), lng: Number(client.longitude) } : null
  const here = position ? { lat: position.lat, lng: position.lng } : null
  const photo = await compressImage(evidence)
  const recordedAt = now.toISOString()
  const allocations = allocatePayment(loan.installments, value, today, settings.overpayment_mode)

  const payload = {
    loan_id: loan.id,
    ...(groupId ? { group_id: groupId } : {}),
    amount: value,
    payment_method_id: method.id,
    note: note?.trim() || null,
    ...(here ? { latitude: here.lat, longitude: here.lng, location_accuracy: position.accuracy ?? null } : {}),
  }
  const record = {
    id,
    group_id: groupId,
    status: 'valid',
    amount: value,
    method: { id: method.id, name: method.name, is_system: method.is_system },
    client: { id: client.id ?? loan.client_id, name: client.name ?? '', document_number: client.document_number ?? '', phone: client.phone ?? null },
    loan: { id: loan.id, code: loan.code, installments_count: loan.installments_count },
    allocations,
    evidence_url: null,
    has_evidence: !!photo,
    distance_meters: here && home ? distanceMeters(here, home) : null,
    note: payload.note,
    collected_by: session.userName,
    recorded_at: recordedAt,
    loan_id: loan.id,
    client_id: loan.client_id,
    collection_route_id: session.routeId,
    payment_method_id: method.id,
    collected_by_id: session.userId,
    latitude: here?.lat ?? null,
    longitude: here?.lng ?? null,
    location_accuracy: position?.accuracy ?? null,
  }

  await enqueue(db, {
    type: PAYMENT_COMMANDS.create,
    entityId: id,
    payload,
    files: { evidence: photo },
    dependsOn: await commandsFor(db, [loan.id, loan.client_id]),
    preview: { payments: [record] },
    label: `${money(value)} · ${record.client.name}`,
    recordedAt,
    routeId: session.routeId,
    userId: session.userId,
  })

  return { message: `Pago de ${money(value)} guardado.`, data: record }
}
