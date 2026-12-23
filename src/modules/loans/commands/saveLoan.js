import { CommandError, commandsFor, enqueue } from '@/sync/outbox'
import { assertAccountsCover, assertCashOpen } from '@/modules/cashSessions/local'
import { dateKey, loanCharges, loanStatusOn, schedule } from '@/lib/loan'
import { money } from '@/lib/format'
import { readLoan, readLoans } from '@/modules/loans/local'
import { readClient } from '@/modules/clients/local'
import { readSettings } from '@/modules/settings/local'
import { readUsableMethods } from '@/modules/paymentMethods/local'
import { LOAN_COMMANDS } from '@/modules/loans/offline'

const OPEN = ['active', 'pending']

/** Lo que se ve en vez del CR-… mientras el crédito no sube (el número lo da el servidor). */
export const NEW_LOAN_CODE = 'Nuevo · sin número'

/**
 * Prestar o renovar, con o sin señal: las mismas reglas de PrepareLoanService contra la copia del celular y las reglas
 * guardadas (`context` de useGetLoanContext: topes de la ruta y de quien presta, cargos del negocio). El plan sale de
 * src/lib/loan, igual que en el servidor. Pasar el tope de quien presta lo deja "por aprobar". El servidor vuelve a
 * revisar todo al subir; el número CR-… llega con la sincronización.
 * `input`: lo que arma useLoanDelivery (`client_id` al prestar; `previous_loan_id` al renovar) y `client`, el que se eligió en
 * pantalla: puede ser de otra ruta y no estar en la copia del celular. Devuelve { message, data }.
 */
export async function saveLoan(db, { id, previous_loan_id: previousId = null, client: picked = null, ...input }, { context, session }) {
  await assertCashOpen(db, session)
  if (!context) throw new CommandError('Abre "Nuevo crédito" una vez con señal para guardar las reglas del negocio.')
  const today = dateKey(new Date())
  const settings = await readSettings(db)
  const previous = previousId ? await readLoan(db, previousId, { today, overdueAfter: settings.overdue_after }) : null
  if (previousId && (!previous || previous.status !== 'active')) throw new CommandError('Solo se renueva un crédito activo.')
  const clientId = previous?.client_id ?? input.client_id
  const client = await readClient(db, clientId) ?? previous?.client ?? (picked?.id === clientId ? picked : null)
  if (!client) throw new CommandError('Busca y elige el cliente.', { client_id: ['Busca y elige el cliente.'] })
  if (client.is_blocked) throw new CommandError(`${client.name} está bloqueado: no se le puede prestar.`)

  const loans = await readLoans(db, { today, overdueAfter: settings.overdue_after })
  const open = loans.find((loan) => loan.client_id === clientId && OPEN.includes(loan.status) && loan.id !== previousId)
  if (open) throw new CommandError(`${client.name} ya tiene el crédito ${open.code ?? 'nuevo'} abierto en esta ruta. Renuévalo en vez de abrir otro.`)
  if (previous && loans.some((loan) => loan.renewed_from_id === previous.id && loan.status === 'pending')) throw new CommandError('Ya hay una renovación de este crédito esperando aprobación.')

  const plan = schedule({
    monto: input.amount,
    tasa: input.interest_rate ?? 0,
    cuotas: input.installments_count,
    frecuencia: input.frequency,
    cadaDias: input.every_days,
    offDays: input.off_days,
    skipHolidays: input.skip_holidays,
    redondeo: input.rounding,
    inicio: today,
  })
  const route = context.route
  if (route.max_loan_amount && plan.monto > route.max_loan_amount) throw new CommandError(`El tope por crédito de la ruta ${route.name} es ${money(route.max_loan_amount)}.`)
  const balance = previous?.balance ?? 0
  if (previous && plan.monto <= balance) throw new CommandError(`El nuevo monto tiene que ser mayor que el saldo que debe (${money(balance)}).`)
  const charges = loanCharges(input.charges ?? context.settings.loan_charges ?? [], plan.monto)
  const chargesTotal = charges.reduce((sum, charge) => sum + charge.amount, 0)
  const delivered = plan.monto - balance - chargesTotal
  if (delivered < 0 || (!previous && delivered === 0)) throw new CommandError(`No queda nada para entregar: los cargos (${money(chargesTotal)}) se comen el monto.`)
  const street = loans.filter((loan) => loan.status === 'active').reduce((sum, loan) => sum + loan.balance, 0)
  if (route.max_portfolio && street - balance + plan.total > route.max_portfolio) {
    throw new CommandError(`Con este crédito la ruta pasaría su tope de dinero en la calle (${money(route.max_portfolio)}). Hoy hay ${money(street)} por cobrar.`)
  }
  // Se presta desde lo que tiene en sus manos (efectivo y sus cuentas) y sin pasarse de lo que hay en cada una.
  const methods = await readUsableMethods(db, { userId: session.userId, purpose: 'spend', business: !!session.canSettle })
  const parts = (input.disbursements ?? []).filter((part) => part.amount > 0)
  if (delivered > 0 && parts.reduce((sum, part) => sum + part.amount, 0) !== delivered) throw new CommandError(`Lo que entregas tiene que sumar ${money(delivered)}.`)
  if (parts.some((part) => !methods.some((method) => method.id === part.payment_method_id))) throw new CommandError('Entrega desde tu efectivo o tus cuentas: ese medio no es tuyo.')
  await assertAccountsCover(db, session, parts.map((part) => ({ methodId: part.payment_method_id, amount: part.amount })), { today, action: 'prestar' })

  const limit = context.lender?.loan_limit
  const needsApproval = !!limit && plan.monto > limit
  const installments = plan.cuotas.map((row) => ({ number: row.n, due_date: row.fecha, amount: row.valor, paid: 0 }))
  const status = needsApproval ? 'pending' : 'active'
  const record = {
    id,
    code: NEW_LOAN_CODE,
    number: null,
    status,
    state: needsApproval ? 'por-aprobar' : loanStatusOn(installments, today, settings.overdue_after).state,
    type: 'fixed',
    client: { id: client.id, name: client.name, document_number: client.document_number, phone: client.phone ?? null, photo_url: client.photo_url ?? null, address: client.address ?? null, neighborhood: client.neighborhood ?? null },
    route: { id: route.id, name: route.name, color: route.color },
    amount: plan.monto,
    interest_rate: plan.tasa,
    total: plan.total,
    interest: plan.interes,
    installment_amount: plan.valorCuota,
    installments_count: installments.length,
    frequency: plan.frecuencia,
    every_days: input.frequency === 'cada' ? input.every_days : null,
    off_days: input.off_days ?? [],
    skip_holidays: input.skip_holidays !== false,
    rounding: input.rounding,
    start_date: plan.inicio,
    end_date: plan.fin,
    delivered_amount: delivered,
    renewal_balance: balance,
    charges_total: chargesTotal,
    charges,
    disbursements: parts.map((part) => {
      const method = methods.find((row) => row.id === part.payment_method_id)
      return { payment_method_id: part.payment_method_id, method: method?.name ?? '', is_system: !!method?.is_system, amount: part.amount }
    }),
    created_by: session.userName,
    renewed_from: previous ? { id: previous.id, code: previous.code } : null,
    renewal: null,
    installments,
    created_at: new Date().toISOString(),
    client_id: client.id,
    collection_route_id: route.id,
    renewed_from_id: previous?.id ?? null,
    created_by_id: session.userId,
  }
  const preview = { loans: [record] }
  // Renovar sin aprobación cierra el anterior de una vez ("Renovado"); por aprobar, el anterior sigue activo.
  if (previous && !needsApproval) preview.loans.push({ ...previous, status: 'renewed', state: 'renovado', renewal: { id, code: NEW_LOAN_CODE } })

  await enqueue(db, {
    type: previous ? LOAN_COMMANDS.renew : LOAN_COMMANDS.create,
    entityId: id,
    payload: { ...input, ...(previous ? { previous_loan_id: previous.id } : { client_id: client.id }) },
    dependsOn: await commandsFor(db, [client.id, previous?.id]),
    preview,
    label: `${money(plan.monto)} · ${client.name}`,
    routeId: session.routeId,
    userId: session.userId,
  })
  const [verb, sent, saved] = previous ? ['Renovación', 'enviada', 'guardada'] : ['Crédito', 'enviado', 'guardado']
  return {
    message: needsApproval ? `${verb} ${sent} a aprobación: pasa tu tope por préstamo.` : `${verb} ${saved}. Entrega ${money(delivered)}.`,
    data: record,
  }
}
