import { openCommands, shortId } from '@/sync/outbox'
import { overlay, pendingOf, previewsFor } from '@/sync/projection'
import { dateKey, nextInstallment } from '@/lib/loan'
import { distanceMeters } from '@/lib/utils'
import { readLoan, readLoans } from '@/modules/loans/local'
import { clientsById } from '@/modules/clients/local'
import { readSettings } from '@/modules/settings/local'
import { readUsableMethods } from '@/modules/paymentMethods/local'
import { NO_PAY_REASON_LABEL, NO_PAY_REASONS } from '@/modules/payments/constants'
import { PAYMENT_COMMANDS } from '@/modules/payments/offline'

/**
 * El "repository" local de cobros: la ruta del día, lo que necesita la pantalla de cobrar, el recibo y la lista de pagos,
 * todo desde la base del celular con lo pendiente encima. Mismas formas que devuelve el API.
 */

/** Orden de los pendientes sin GPS: primero la mora. Igual que GetDayPaymentService::SEVERITY. */
const SEVERITY = { mora: 0, atrasado: 1, 'al-dia': 2, pagado: 3 }

const dayOf = (iso) => (iso ? dateKey(new Date(iso)) : null)

/** Pagos (servidor + por subir + para revisar) de la copia local. */
export async function readAllPayments(db) {
  const [base, commands] = await Promise.all([db.payments.toArray(), openCommands(db)])
  return overlay(base, previewsFor(commands, 'payments'))
}

/** Desde el día anterior: las fechas vienen en UTC y el día del negocio empieza unas horas corrido. */
const sinceDayBefore = (day) => {
  const date = new Date(`${day}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() - 1)
  return date.toISOString().slice(0, 10)
}

/** Solo lo reciente, por el índice de fecha, para no leer los 60 días guardados. Quien llama filtra el día exacto. */
async function readRecent(db, table, day) {
  const [base, commands] = await Promise.all([db[table].where('recorded_at').aboveOrEqual(sinceDayBefore(day)).toArray(), openCommands(db)])
  return overlay(base, previewsFor(commands, table))
}

/** Lo que cuenta como cobrado: válido y no rechazado por el servidor. */
const counts = (payment) => payment.status === 'valid' && payment._sync !== 'review'

/**
 * La ruta del día: créditos activos que deben algo hoy y los que ya se visitaron (pagó o "no pagó").
 * `here`: { lat, lng } para ordenar por cercanía. Port de GetDayPaymentService.
 */
export async function readPaymentDay(db, { today, here = null }) {
  const settings = await readSettings(db)
  const [loans, payments, visits] = await Promise.all([readLoans(db, { today, overdueAfter: settings.overdue_after }), readRecent(db, 'payments', today), readRecent(db, 'visits', today)])

  const paidToday = new Map()
  for (const payment of payments.filter((row) => counts(row) && dayOf(row.recorded_at) === today)) {
    const current = paidToday.get(payment.loan_id) ?? { amount: 0, at: payment.recorded_at, pending: false }
    paidToday.set(payment.loan_id, {
      amount: current.amount + payment.amount,
      at: payment.recorded_at > current.at ? payment.recorded_at : current.at,
      pending: current.pending || payment._sync === 'pending',
    })
  }
  const visitedToday = new Map()
  for (const visit of visits.filter((row) => row._sync !== 'review' && dayOf(row.recorded_at) === today)) {
    const current = visitedToday.get(visit.loan_id)
    if (!current || visit.recorded_at > current.recorded_at) visitedToday.set(visit.loan_id, visit)
  }

  const candidates = loans.filter((loan) => loan.status === 'active' || (loan.status === 'paid' && paidToday.has(loan.id)))
  const clients = await clientsById(db, candidates.map((loan) => loan.client_id))

  const items = candidates.flatMap((loan) => {
    const payment = paidToday.get(loan.id) ?? null
    const visit = visitedToday.get(loan.id) ?? null
    if (loan.to_collect_today <= 0 && !payment && !visit) return []
    const client = clients.get(loan.client_id) ?? loan.client ?? {}
    const home = client.latitude != null ? { lat: Number(client.latitude), lng: Number(client.longitude) } : null
    return [{
      loan_id: loan.id,
      code: loan.code ?? 'Nuevo',
      state: loan.state,
      installment_amount: loan.installment_amount,
      to_collect_today: loan.to_collect_today,
      overdue: loan.overdue,
      overdue_count: loan.overdue_count,
      days_late: loan.days_late,
      balance: loan.balance,
      client: {
        id: client.id ?? loan.client_id,
        name: client.name ?? loan.client?.name ?? 'Cliente',
        phone: client.phone ?? null,
        photo_url: client.photo_url ?? null,
        address: client.address ?? null,
        neighborhood: client.neighborhood ?? null,
        latitude: home?.lat ?? null,
        longitude: home?.lng ?? null,
      },
      distance_meters: here && home ? distanceMeters(here, home) : null,
      visit: payment
        ? { result: 'paid', amount: payment.amount, at: payment.at, pending: payment.pending }
        : visit ? { result: 'no_pay', reason: NO_PAY_REASON_LABEL[visit.reason] ?? visit.reason, note: visit.note, at: visit.recorded_at, pending: visit._sync === 'pending' } : null,
    }]
  })

  const pending = items.filter((item) => !item.visit).sort((a, b) => (a.distance_meters ?? Infinity) - (b.distance_meters ?? Infinity)
    || (SEVERITY[a.state] ?? 9) - (SEVERITY[b.state] ?? 9)
    || a.client.name.localeCompare(b.client.name))
  const done = items.filter((item) => item.visit).sort((a, b) => String(b.visit.at).localeCompare(String(a.visit.at)))

  return {
    date: today,
    summary: {
      collected: [...paidToday.values()].reduce((sum, row) => sum + row.amount, 0),
      pending: pending.reduce((sum, item) => sum + item.to_collect_today, 0),
      visits: items.length,
      visited: done.length,
      no_pay: done.filter((item) => item.visit.result === 'no_pay').length,
    },
    pending,
    done,
  }
}

/** Notas rápidas del "no pagó": activas, las más usadas primero (con las creadas sin señal). */
export async function readQuickNotes(db) {
  const [base, commands] = await Promise.all([db.visit_notes.toArray(), openCommands(db)])
  return overlay(base, previewsFor(commands, 'visit_notes'))
    .filter((note) => note.is_active !== false)
    .sort((a, b) => (b.uses ?? 0) - (a.uses ?? 0) || String(a.text).localeCompare(String(b.text)))
}

/** Lo que necesita la pantalla de cobrar (misma forma que GET payments/context/{loan}). Lanza si no se le puede cobrar. */
export async function readPaymentContext(db, loanId, { today, userId = null }) {
  const settings = await readSettings(db)
  const loan = await readLoan(db, loanId, { today, overdueAfter: settings.overdue_after })
  if (!loan) throw new Error('No encontramos este crédito en la ruta en la que trabajas.')
  if (loan.status !== 'active') throw new Error(`El crédito ${loan.code ?? ''} no está activo: no se le puede cobrar.`.replace('  ', ' '))
  const client = (await clientsById(db, [loan.client_id])).get(loan.client_id) ?? loan.client ?? {}
  return {
    loan: { ...loan, client: { ...(loan.client ?? {}), ...client } },
    client_location: client.latitude != null ? { lat: Number(client.latitude), lng: Number(client.longitude) } : null,
    settings: { overpayment_mode: settings.overpayment_mode, overdue_after: settings.overdue_after },
    // Efectivo, sus cuentas y las del negocio que tiene asignadas (o sin nadie asignado).
    payment_methods: await readUsableMethods(db, { userId, purpose: 'collect' }),
    no_pay_reasons: NO_PAY_REASONS,
    quick_notes: await readQuickNotes(db),
  }
}

/** Un pago con lo del recibo (forma de PaymentResource con `receipt`). `business`: { name, document_number }. */
export async function readPayment(db, id, { today, business = null }) {
  const [base, commands] = await Promise.all([db.payments.get(id), openCommands(db)])
  const [payment] = overlay(base ? [base] : [], previewsFor(commands, 'payments').filter((row) => row.id === id))
  if (!payment) return null
  const settings = await readSettings(db)
  const loan = await readLoan(db, payment.loan_id, { today, overdueAfter: settings.overdue_after })
  const next = loan ? nextInstallment(loan.installments) : null
  // Cobro con varios medios: las partes (mismo group_id) se muestran juntas en el recibo.
  const parts = payment.group_id
    ? (await readAllPayments(db)).filter((row) => row.group_id === payment.group_id && row.status === 'valid' && row._sync !== 'review')
      .sort((a, b) => String(a.recorded_at).localeCompare(String(b.recorded_at)))
    : []
  const merged = new Map()
  for (const part of parts) {
    for (const allocation of part.allocations ?? []) {
      const row = merged.get(allocation.number) ?? { ...allocation, amount: 0 }
      row.amount += allocation.amount
      merged.set(allocation.number, row)
    }
  }
  return {
    ...payment,
    ...(parts.length > 1 ? {
      group: parts.map((part) => ({ id: part.id, amount: part.amount, method: part.method?.name ?? '' })),
      group_total: parts.reduce((sum, part) => sum + part.amount, 0),
      group_allocations: [...merged.values()].sort((a, b) => a.number - b.number),
    } : {}),
    receipt: payment.receipt ?? `R-${shortId(payment.id)}`,
    business: payment.business ?? business,
    balance: loan?.balance ?? payment.balance ?? 0,
    paid_installments: loan?.paid_installments ?? payment.paid_installments ?? 0,
    next_due_date: next?.due_date ?? null,
    next_due_amount: next?.owed ?? 0,
    loan: { ...(payment.loan ?? {}), id: payment.loan_id, code: loan?.code ?? payment.loan?.code, installments_count: loan?.installments_count ?? payment.loan?.installments_count },
  }
}

const matches = (payment, search) => {
  const text = String(search ?? '').trim().toLowerCase()
  if (!text) return true
  const digits = text.replace(/\D/g, '')
  return String(payment.client?.name ?? '').toLowerCase().includes(text) || (digits && String(payment.client?.document_number ?? '').replace(/\D/g, '').includes(digits)) || String(payment.client?.document_number ?? '').toLowerCase().includes(text)
}

/** Pagos de un día, paginados como el API (`data`, `current_page`, `last_page`, `per_page`, `total`). */
export async function readPaymentPage(db, { date, search = '', status = 'all', payment_method_id: methodId = null, page = 1, limit = 10 }) {
  const rows = (await readAllPayments(db))
    .filter((payment) => dayOf(payment.recorded_at) === date)
    .filter((payment) => status === 'all' || payment.status === status)
    .filter((payment) => !methodId || payment.payment_method_id === methodId)
    .filter((payment) => matches(payment, search))
    .sort((a, b) => String(b.recorded_at).localeCompare(String(a.recorded_at)))
  const perPage = Number(limit) || 10
  const current = Math.max(1, Number(page) || 1)
  return {
    data: rows.slice((current - 1) * perPage, current * perPage),
    current_page: current,
    per_page: perPage,
    total: rows.length,
    last_page: Math.max(1, Math.ceil(rows.length / perPage)),
  }
}

/** Cifras de un día por medio de pago (forma de GET payments/summary). */
export async function readPaymentSummary(db, { date }) {
  const rows = (await readAllPayments(db)).filter((payment) => dayOf(payment.recorded_at) === date && payment._sync !== 'review')
  const valid = rows.filter((payment) => payment.status === 'valid')
  const byMethod = new Map()
  for (const payment of valid) {
    const key = payment.payment_method_id
    const current = byMethod.get(key) ?? { id: key, name: payment.method?.name ?? '—', is_system: !!payment.method?.is_system, amount: 0, count: 0, with_evidence: 0 }
    current.amount += payment.amount
    current.count += 1
    if (payment.evidence_url || payment.has_evidence) current.with_evidence += 1
    byMethod.set(key, current)
  }
  const methods = [...byMethod.values()].sort((a, b) => b.amount - a.amount)
  return {
    total: methods.reduce((sum, method) => sum + method.amount, 0),
    count: methods.reduce((sum, method) => sum + method.count, 0),
    voided: rows.filter((payment) => payment.status === 'voided').length,
    pending: rows.filter((payment) => payment._sync === 'pending').length,
    methods,
  }
}

/** Pagos de un crédito, los más nuevos primero. */
export async function readPaymentsByLoan(db, loanId) {
  return (await readAllPayments(db)).filter((payment) => payment.loan_id === loanId).sort((a, b) => String(b.recorded_at).localeCompare(String(a.recorded_at)))
}

/** ¿Hay pagos por subir de este crédito? (la pantalla de anular lo avisa). */
export async function hasPendingPayments(db, loanId) {
  return pendingOf(await openCommands(db), PAYMENT_COMMANDS.create).some((command) => command.payload.loan_id === loanId)
}
