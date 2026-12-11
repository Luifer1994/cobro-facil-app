import { COMMAND, CommandError, enqueue } from '@/sync/outbox'
import { assertCashOpen } from '@/modules/cashSessions/local'
import { compressImage } from '@/sync/files'
import { dateKey } from '@/lib/loan'
import { money } from '@/lib/format'
import { readExpenseCategories, spentInCategory } from '@/modules/expenses/local'

/**
 * Registrar un gasto de la ruta, con o sin señal: la categoría activa, la foto si la pide y sin pasar el tope del día
 * (con lo ya gastado en el celular). El servidor vuelve a validar al subir. Devuelve { message, data } como el API.
 */
export async function createExpense(db, { id, categoryId, amount, note = null, evidence = null, position = null }, session) {
  await assertCashOpen(db, session)
  const category = (await readExpenseCategories(db, { onlyActive: true })).find((row) => row.id === categoryId)
  if (!category) throw new CommandError('Elige en qué gastaste.', { expense_category_id: ['Elige en qué gastaste.'] })
  const value = Math.round(Number(amount) || 0)
  if (value < 100) throw new CommandError('Escribe cuánto gastaste.', { amount: ['Escribe cuánto gastaste.'] })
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

  const photo = await compressImage(evidence)
  const recordedAt = now.toISOString()
  const payload = {
    expense_category_id: category.id,
    amount: value,
    note: note?.trim() || null,
    ...(position ? { latitude: position.lat, longitude: position.lng } : {}),
  }
  const record = {
    id,
    collection_route_id: session.routeId,
    expense_category_id: category.id,
    category: { id: category.id, name: category.name, icon: category.icon },
    amount: value,
    note: payload.note,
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
    type: COMMAND.expenseCreate,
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
