import { CommandError, enqueue } from '@/sync/outbox'
import { readQuickNotes } from '@/modules/payments/local'
import { PAYMENT_COMMANDS } from '@/modules/payments/offline'

const clean = (text) => String(text ?? '').replace(/\s+/g, ' ').trim()

/**
 * Nota rápida nueva del "no pagó", creada ahí mismo (también sin señal). Si ya existe una con el mismo texto, devuelve
 * esa en vez de duplicarla (el servidor hace lo mismo con las que lleguen de otros celulares).
 */
export async function createVisitNote(db, { id, text }, session) {
  const value = clean(text)
  if (value.length < 2) throw new CommandError('Escribe la nota.', { text: ['Escribe la nota.'] })
  if (value.length > 80) throw new CommandError('Máximo 80 letras.', { text: ['Máximo 80 letras.'] })
  const existing = (await readQuickNotes(db)).find((note) => note.text.toLowerCase() === value.toLowerCase())
  if (existing) return { message: 'Esa nota ya estaba.', data: existing }

  const record = { id, text: value.charAt(0).toUpperCase() + value.slice(1), uses: 0, is_active: true }
  await enqueue(db, {
    type: PAYMENT_COMMANDS.visitNote,
    entityId: id,
    payload: { text: record.text },
    preview: { visit_notes: [record] },
    label: record.text,
    routeId: session.routeId,
    userId: session.userId,
  })
  return { message: 'Nota guardada.', data: record }
}
