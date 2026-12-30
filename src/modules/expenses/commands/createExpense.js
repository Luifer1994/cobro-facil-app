import { CommandError, enqueue } from '@/sync/outbox'
import { assertAccountsCover, assertCashOpen } from '@/modules/cashSessions/local'
import { compressImage } from '@/sync/files'
import { dateKey } from '@/lib/loan'
import { country } from '@/lib/country'
import { money } from '@/lib/format'
import { readExpenseCategories, spentInCategory } from '@/modules/expenses/local'
import { readUsableMethods } from '@/modules/paymentMethods/local'
import { EXPENSE_COMMANDS } from '@/modules/expenses/offline'

/** Con qué se pagó: lo que tiene en sus manos (efectivo y sus cuentas), sin repetir, que sume el valor. Sin partes, todo en efectivo (como el API). */
async function paymentParts(db, parts, value, session) {
  const methods = await readUsableMethods(db, { userId: session.userId, purpose: 'spend', business: !!session.canSettle })
  const byId = new Map(methods.map((method) => [method.id, method]))
  const valid = (parts ?? []).filter((part) => part.methodId && Math.round(Number(part.amount) || 0) > 0)
  if (!valid.length) {
    const cash = methods.find((method) => method.is_system)
    return cash ? [{ payment_method_id: cash.id, method: cash.name, is_system: true, logo_url: cash.logo_url ?? null, amount: value }] : []
  }
  if (new Set(valid.map((part) => part.methodId)).size !== valid.length) throw new CommandError('No repitas el mismo medio: suma los valores.')
  const rows = valid.map((part) => {
    const method = byId.get(part.methodId)
    if (!method) throw new CommandError('Ese medio no es tuyo: paga el gasto con tu efectivo o tus cuentas.')
    return { payment_method_id: method.id, method: method.name, is_system: !!method.is_system, logo_url: method.logo_url ?? null, amount: Math.round(Number(part.amount)) }
  })
  const sum = rows.reduce((total, row) => total + row.amount, 0)
  if (sum !== value) throw new CommandError(`Los medios suman ${money(sum)} y el gasto es de ${money(value)}.`, { payments: ['Revisa los valores de cada medio.'] })
  return rows
}

/**
 * Registrar un gasto de la ruta, con o sin señal: la categoría activa, la foto si la pide, sin pasar el tope del día
 * (con lo ya gastado en el celular) y con qué se pagó (`parts`: [{ methodId, amount }], uno o varios medios; solo el
 * efectivo sale de la caja). El servidor vuelve a validar al subir. Devuelve { message, data } como el API.
 */
export async function createExpense(db, { id, categoryId, amount, parts = [], note = null, evidence = null, position = null }, session) {
  await assertCashOpen(db, session)
  const category = (await readExpenseCategories(db, { onlyActive: true })).find((row) => row.id === categoryId)
  if (!category) throw new CommandError('Elige en qué gastaste.', { expense_category_id: ['Elige en qué gastaste.'] })
  const value = Math.round(Number(amount) || 0)
  if (value < country().money.min_amount) throw new CommandError('Escribe cuánto gastaste.', { amount: ['Escribe cuánto gastaste.'] })
  if (category.requires_photo && !evidence) throw new CommandError(`Para ${category.name} toma la foto del recibo.`, { evidence: ['Toma la foto del recibo.'] })

  const now = new Date()
  if (category.daily_cap != null) {
    const spent = await spentInCategory(db, { categoryId, day: dateKey(now) })
    if (spent + value > category.daily_cap) {
      const left = Math.max(0, category.daily_cap - spent)
      const message = `${category.name} tiene tope de ${money(category.daily_cap)} al día: ${left ? `te quedan ${money(left)}.` : 'ya se usó todo.'}`
      throw new CommandError(message, { amount: [message] })
    }
  }

  const payments = await paymentParts(db, parts, value, session)
  await assertAccountsCover(db, session, payments.map((part) => ({ methodId: part.payment_method_id, amount: part.amount })), { today: dateKey(now), action: 'gastar' })
  const photo = await compressImage(evidence)
  const recordedAt = now.toISOString()
  const payload = {
    expense_category_id: category.id,
    amount: value,
    note: note?.trim() || null,
    payments: payments.map(({ payment_method_id, amount: part }) => ({ payment_method_id, amount: part })),
    ...(position ? { latitude: position.lat, longitude: position.lng } : {}),
  }
  const record = {
    id,
    collection_route_id: session.routeId,
    expense_category_id: category.id,
    category: { id: category.id, name: category.name, icon: category.icon },
    amount: value,
    note: payload.note,
    payments,
    evidence_url: null,
    has_evidence: !!photo,
    latitude: position?.lat ?? null,
    longitude: position?.lng ?? null,
    status: 'valid',
    spent_by_id: session.userId,
    spent_by: session.userName,
    recorded_at: recordedAt,
  }

  await enqueue(db, {
    type: EXPENSE_COMMANDS.create,
    entityId: id,
    payload,
    files: { evidence: photo },
    preview: { expenses: [record] },
    label: `${category.name} · ${money(value)}`,
    recordedAt,
    routeId: session.routeId,
    userId: session.userId,
  })
  return { message: `Gasto de ${category.name} por ${money(value)} guardado.`, data: record }
}
