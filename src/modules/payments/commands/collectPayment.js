import { CommandError, uuidv7 } from '@/sync/outbox'
import { money } from '@/lib/format'
import { createPayment } from '@/modules/payments/commands/createPayment'

/**
 * Un cobro, con uno o varios medios (p. ej. una parte en efectivo y otra en Nequi). Cada parte es un pago con su medio
 * (así cuenta bien en la caja y en "otros medios"), unidos por `groupId` para que el recibo los muestre juntos. Las
 * partes se reparten en orden sobre el crédito ya con la anterior aplicada. La foto va con la primera parte que no es
 * efectivo (la captura de la transferencia) o, si todo es efectivo, con la primera.
 * `parts`: [{ methodId, amount, isCash }]. Devuelve { message, data: primer pago } como el API.
 */
export async function collectPayment(db, { id, groupId, loanId, parts, evidence = null, note = null, position = null }, session) {
  const valid = parts.filter((part) => part.methodId && Number(part.amount) > 0)
  if (!valid.length) throw new CommandError('Escribe cuánto pagó.', { amount: ['Escribe cuánto pagó.'] })
  if (new Set(valid.map((part) => part.methodId)).size !== valid.length) throw new CommandError('No repitas el mismo medio: suma los valores.')
  const photoPart = valid.findIndex((part) => !part.isCash)
  const withPhoto = photoPart === -1 ? 0 : photoPart
  const total = valid.reduce((sum, part) => sum + Number(part.amount), 0)
  const shared = valid.length > 1 ? groupId : null

  let first = null
  for (const [index, part] of valid.entries()) {
    const result = await createPayment(db, {
      id: index === 0 ? id : uuidv7(),
      groupId: shared,
      loanId,
      amount: part.amount,
      methodId: part.methodId,
      evidence: index === withPhoto ? evidence : null,
      note,
      position,
    }, session)
    first ??= result.data
  }
  return { message: `Pago de ${money(total)} guardado${valid.length > 1 ? ` en ${valid.length} medios` : ''}.`, data: first }
}
