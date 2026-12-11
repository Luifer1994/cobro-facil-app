import { openCommands } from '@/sync/outbox'
import { overlay, pendingOf, previewsFor } from '@/sync/projection'
import { applyAllocations, loanStatusOn } from '@/lib/loan'
import { localPage, matchesSearch } from '@/lib/query'
import { readSettings } from '@/modules/settings/local'
import { readUsableMethods } from '@/modules/paymentMethods/local'
import { PAYMENT_COMMANDS } from '@/modules/payments/offline'

/** La palabra del estado (las claves de loanStatus.js), igual que LoanResource. */
const STATE = { pending: 'por-aprobar', rejected: 'rechazado', renewed: 'renovado', paid: 'pagado' }

/**
 * Un crédito como lo pintan las pantallas, al día de `today`: las cuotas con los pagos que todavía no suben y el saldo,
 * atraso y "lo de hoy" recalculados (los del servidor envejecen de un día para otro).
 */
export function projectLoan(loan, pendingPayments, today, overdueAfter) {
  const installments = pendingPayments.reduce((rows, payment) => applyAllocations(rows, payment.allocations ?? []), loan.installments ?? [])
  const live = loanStatusOn(installments, today, overdueAfter)
  const status = loan.status === 'active' && installments.length && live.balance <= 0 ? 'paid' : loan.status
  return {
    ...loan,
    ...live,
    installments,
    status,
    state: STATE[status] ?? live.state,
    pending_payments: pendingPayments.length,
  }
}

const groupBy = (rows, key) => rows.reduce((map, row) => map.set(row[key], [...(map.get(row[key]) ?? []), row]), new Map())

/** Todos los créditos de la copia local (con los creados sin señal), proyectados a `today`. */
export async function readLoans(db, { today, overdueAfter }) {
  const [base, commands] = await Promise.all([db.loans.toArray(), openCommands(db)])
  const loans = overlay(base, previewsFor(commands, 'loans'))
  const payments = groupBy(previewsFor(pendingOf(commands, PAYMENT_COMMANDS.create), 'payments'), 'loan_id')
  return loans.map((loan) => projectLoan(loan, payments.get(loan.id) ?? [], today, overdueAfter))
}

export async function readLoan(db, id, { today, overdueAfter }) {
  const [base, commands] = await Promise.all([db.loans.get(id), openCommands(db)])
  const [loan] = overlay(base ? [base] : [], previewsFor(commands, 'loans').filter((row) => row.id === id))
  if (!loan) return null
  const payments = previewsFor(pendingOf(commands, PAYMENT_COMMANDS.create), 'payments').filter((payment) => payment.loan_id === id)
  return projectLoan(loan, payments, today, overdueAfter)
}

/** Igual que LoanRepository::getAll: "Activos" incluye atrasados y en mora. */
const FILTER = {
  all: () => true,
  active: (loan) => loan.status === 'active',
  late: (loan) => loan.status === 'active' && loan.state === 'atrasado',
  mora: (loan) => loan.status === 'active' && loan.state === 'mora',
  pending: (loan) => loan.status === 'pending',
  paid: (loan) => loan.status === 'paid',
  renewed: (loan) => loan.status === 'renewed',
  rejected: (loan) => loan.status === 'rejected',
}

/** Créditos de la ruta por páginas como GET loans/get-all (los nuevos sin número primero, luego por número). */
/** Más filtros (como el API): rango de días sobre start_date o end_date (`date_by`), frecuencia y origen (new|renewal). */
const matchesExtra = (loan, { date_by: dateBy, date_from: from, date_to: to, frequency, origin }) => {
  const day = (dateBy === 'end' ? loan.end_date : loan.start_date)?.slice(0, 10)
  if ((from || to) && !day) return false
  if (from && day < from) return false
  if (to && day > to) return false
  if (frequency && loan.frequency !== frequency) return false
  if (origin === 'new' && loan.renewed_from_id) return false
  if (origin === 'renewal' && !loan.renewed_from_id) return false
  return true
}

export async function readLoanPage(db, { search = '', filter = 'active', page = 1, limit = 10, today, overdueAfter, ...extra }) {
  const rows = (await readLoans(db, { today, overdueAfter }))
    .filter(FILTER[filter] ?? FILTER.all)
    .filter((loan) => matchesExtra(loan, extra))
    .filter((loan) => matchesSearch(search, loan.code, loan.client?.name, loan.client?.document_number, loan.client?.phone))
    .sort((a, b) => (b.number ?? Infinity) - (a.number ?? Infinity))
  return localPage(rows, { page, limit })
}

/** Cifras de la cartera como GET loans/summary. */
export async function readLoanSummary(db, { today, overdueAfter }) {
  const loans = await readLoans(db, { today, overdueAfter })
  const active = loans.filter((loan) => loan.status === 'active')
  const delivered = loans.filter((loan) => ['active', 'paid', 'renewed'].includes(loan.status))
  const byName = new Map()
  for (const loan of delivered) {
    for (const charge of loan.charges ?? []) {
      const row = byName.get(charge.name) ?? { name: charge.name, amount: 0, loans: 0 }
      row.amount += charge.amount
      row.loans += 1
      byName.set(charge.name, row)
    }
  }
  return {
    lent: active.reduce((sum, loan) => sum + loan.amount, 0),
    outstanding: active.reduce((sum, loan) => sum + loan.balance, 0),
    overdue: active.reduce((sum, loan) => sum + loan.overdue, 0),
    active: active.length,
    pending: loans.filter((loan) => loan.status === 'pending').length,
    charges: delivered.reduce((sum, loan) => sum + (loan.charges_total ?? 0), 0),
    charges_by_name: [...byName.values()].sort((a, b) => a.name.localeCompare(b.name)),
  }
}

/** Créditos de un cliente en la ruta (los de otras rutas solo llegan del API). */
export async function readLoansByClient(db, clientId, { today, overdueAfter }) {
  return (await readLoans(db, { today, overdueAfter })).filter((loan) => loan.client_id === clientId).sort((a, b) => (b.number ?? Infinity) - (a.number ?? Infinity))
}

/** Lo que hay en la calle en la ruta (para el tope de cartera sin señal). */
export async function readPortfolio(db, { today, overdueAfter }) {
  return (await readLoans(db, { today, overdueAfter })).filter((loan) => loan.status === 'active').reduce((sum, loan) => sum + loan.balance, 0)
}

/**
 * Lo que necesita la pantalla de prestar, desde la base del celular (misma forma que GET loans/context, sin `lender`, que
 * lo arma quien llama con la sesión): reglas del negocio, la ruta con lo que hay en la calle y los medios para entregar
 * (su efectivo y sus cuentas; quien maneja la plata del negocio, también las del negocio). Sirve sin señal aunque nunca
 * se haya abierto la pantalla con señal.
 */
export async function readLoanContext(db, { routeId, userId, business = false, today }) {
  const settings = await readSettings(db)
  const route = routeId ? await db.routes.get(routeId) : null
  const methods = await readUsableMethods(db, { userId, purpose: 'spend', business })
  return {
    settings: {
      interest_options: settings.interest_options ?? [],
      default_interest: settings.default_interest,
      frequencies: settings.frequencies ?? [],
      off_days: settings.off_days ?? [],
      skip_holidays: !!settings.skip_holidays,
      rounding: settings.rounding,
      overdue_after: settings.overdue_after,
      show_monthly_rate: !!settings.show_monthly_rate,
      loan_charges: settings.loan_charges ?? [],
      collectors_can_change_interest: !!settings.collectors_can_change_interest,
    },
    route: route
      ? { id: route.id, name: route.name, color: route.color, max_loan_amount: route.max_loan_amount ?? null, max_portfolio: route.max_portfolio ?? null, portfolio: await readPortfolio(db, { today, overdueAfter: settings.overdue_after }) }
      : null,
    payment_methods: methods.map(({ id, name, is_system, kind, logo_url }) => ({ id, name, is_system, kind, logo_url })),
  }
}
