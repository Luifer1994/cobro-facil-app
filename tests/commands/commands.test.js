import { beforeEach, describe, expect, it } from 'vitest'
import { createCobroDb } from '@/sync/db'
import { applyChanges } from '@/sync/engine'
import { COMMAND_STATUS, openCommands } from '@/sync/outbox'
import { createPayment, createNoPay, createVisitNote } from '@/modules/payments/commands'
import { createExpense } from '@/modules/expenses/commands'
import { saveLoan } from '@/modules/loans/commands'
import { saveClient } from '@/modules/clients/commands'
import { readLoan } from '@/modules/loans/local'
import { readPaymentDay } from '@/modules/payments/local'
import { readExpenseSummary } from '@/modules/expenses/local'
import { dateKey } from '@/lib/loan'

const today = dateKey(new Date())
const day = (offset) => { const d = new Date(); d.setDate(d.getDate() + offset); return dateKey(d) }
const session = { routeId: 'R1', userId: 'U1', userName: 'Jhon' }

let db
let n = 0
beforeEach(async () => {
  db = createCobroDb(`cmd_${n++}`)
  await db.open()
  await applyChanges(db, {
    settings: [{ id: 'S', overpayment_mode: 'next', overdue_after: 3, sync_version: 1 }],
    payment_methods: [{ id: 'CASH', name: 'Efectivo', is_system: true, is_active: true, sort: 0, sync_version: 1 }],
    clients: [{ id: 'C1', name: 'Ana Pérez', document_number: '12345678', latitude: 9.79, longitude: -74.78, sync_version: 1 }],
    loans: [{
      id: 'L1', code: 'CR-0001', number: 1, status: 'active', client_id: 'C1', collection_route_id: 'R1', amount: 100000, total: 120000, installment_amount: 20000, installments_count: 6,
      client: { id: 'C1', name: 'Ana Pérez' }, sync_version: 2,
      installments: [
        { number: 1, due_date: day(-2), amount: 20000, paid: 20000 },
        { number: 2, due_date: day(-1), amount: 20000, paid: 0 },
        { number: 3, due_date: today, amount: 20000, paid: 0 },
        { number: 4, due_date: day(1), amount: 20000, paid: 0 },
        { number: 5, due_date: day(2), amount: 20000, paid: 0 },
        { number: 6, due_date: day(3), amount: 20000, paid: 0 },
      ],
    }],
    expense_categories: [
      { id: 'FOOD', name: 'Comida', icon: 'food', daily_cap: 20000, requires_photo: false, is_active: true, sync_version: 1 },
      { id: 'GAS', name: 'Gasolina', icon: 'fuel', daily_cap: null, requires_photo: true, is_active: true, sync_version: 1 },
    ],
  })
})

describe('createPayment', () => {
  it('reparte en las cuotas, baja el saldo en la pantalla y queda por subir', async () => {
    const { data } = await createPayment(db, { id: 'P1', loanId: 'L1', amount: 30000, methodId: 'CASH', position: { lat: 9.79, lng: -74.78, accuracy: 5 } }, session)
    expect(data.allocations).toEqual([{ number: 2, amount: 20000, late: true }, { number: 3, amount: 10000, late: false }])
    expect(data.distance_meters).toBe(0)
    const loan = await readLoan(db, 'L1', { today, overdueAfter: 3 })
    expect(loan.balance).toBe(70000)
    expect(loan.to_collect_today).toBe(10000)
    const [command] = await openCommands(db)
    expect(command).toMatchObject({ type: 'payment.create', entity_id: 'P1', status: COMMAND_STATUS.pending, payload: { loan_id: 'L1', amount: 30000, latitude: 9.79 } })
  })

  it('no deja pagar más que el saldo', async () => {
    await expect(createPayment(db, { id: 'P2', loanId: 'L1', amount: 100001, methodId: 'CASH' }, session)).rejects.toThrow('no puede pagar más que el saldo')
    expect(await db.outbox.count()).toBe(0)
  })

  it('la ruta del día suma lo cobrado sin señal y lo marca sin subir', async () => {
    await createPayment(db, { id: 'P3', loanId: 'L1', amount: 40000, methodId: 'CASH' }, session)
    const result = await readPaymentDay(db, { today })
    expect(result.summary.collected).toBe(40000)
    expect(result.done[0].visit).toMatchObject({ result: 'paid', amount: 40000, pending: true })
  })
})

describe('createNoPay y notas rápidas', () => {
  it('otro motivo pide la nota; una nota rápida repetida no se duplica', async () => {
    await expect(createNoPay(db, { id: 'V1', loanId: 'L1', reason: 'other' }, session)).rejects.toThrow('Cuenta qué pasó')
    const first = await createVisitNote(db, { id: 'N1', text: '  se fue  de viaje ' }, session)
    expect(first.data.text).toBe('Se fue de viaje')
    const again = await createVisitNote(db, { id: 'N2', text: 'SE FUE DE VIAJE' }, session)
    expect(again.data.id).toBe('N1')
    await createNoPay(db, { id: 'V2', loanId: 'L1', reason: 'not_home', note: first.data.text, visitNoteId: 'N1' }, session)
    const commands = await openCommands(db)
    expect(commands.map((c) => c.type)).toEqual(['visit_note.create', 'payment.no_pay'])
    expect(commands[1].depends_on).toEqual([commands[0].id])
  })
})

describe('createExpense', () => {
  it('respeta el tope diario con lo ya gastado en el celular y pide la foto', async () => {
    await createExpense(db, { id: 'E1', categoryId: 'FOOD', amount: 15000 }, session)
    await expect(createExpense(db, { id: 'E2', categoryId: 'FOOD', amount: 6000 }, session)).rejects.toThrow('te quedan $')
    await expect(createExpense(db, { id: 'E3', categoryId: 'GAS', amount: 10000 }, session)).rejects.toThrow('foto del recibo')
    const summary = await readExpenseSummary(db, { from: today, to: today })
    expect(summary.total).toBe(15000)
    expect(summary.categories.find((c) => c.id === 'FOOD').left).toBe(5000)
  })
})

describe('saveClient y saveLoan', () => {
  const context = {
    settings: { loan_charges: [] },
    route: { id: 'R1', name: 'Centro', color: 'emerald', max_loan_amount: 1000000, max_portfolio: null, portfolio: 0 },
    lender: { name: 'Jhon', loan_limit: 300000 },
  }
  const terms = { amount: 200000, interest_rate: 20, installments_count: 20, frequency: 'diario', every_days: null, off_days: [0], skip_holidays: true, rounding: 100, disbursements: [{ payment_method_id: 'CASH', amount: 200000 }] }

  it('cliente nuevo y su crédito sin señal, en orden', async () => {
    await saveClient(db, { id: 'C2', document_number: '987654', name: 'Luis Gómez' }, session)
    await expect(saveClient(db, { id: 'C3', document_number: '987654', name: 'Otro' }, session)).rejects.toThrow('Ya hay un cliente con esa cédula')
    const { data } = await saveLoan(db, { id: 'L2', client_id: 'C2', ...terms }, { context, session })
    expect(data).toMatchObject({ code: 'Nuevo · sin número', status: 'active', total: 240000, delivered_amount: 200000, installments_count: 20 })
    const commands = await openCommands(db)
    expect(commands.map((c) => c.type)).toEqual(['client.create', 'loan.create'])
    expect(commands[1].depends_on).toEqual([commands[0].id])
  })

  it('con crédito abierto no deja abrir otro; pasar el tope lo deja por aprobar', async () => {
    await expect(saveLoan(db, { id: 'L3', client_id: 'C1', ...terms }, { context, session })).rejects.toThrow('ya tiene el crédito CR-0001 abierto')
    await saveClient(db, { id: 'C4', document_number: '555666', name: 'Rosa Díaz' }, session)
    const { data } = await saveLoan(db, { id: 'L4', client_id: 'C4', ...terms, amount: 400000, disbursements: [{ payment_method_id: 'CASH', amount: 400000 }] }, { context, session })
    expect(data.status).toBe('pending')
  })

  it('renovar descuenta el saldo y deja el anterior renovado', async () => {
    const { data } = await saveLoan(db, { id: 'L5', previous_loan_id: 'L1', ...terms, amount: 150000, disbursements: [{ payment_method_id: 'CASH', amount: 50000 }] }, { context, session })
    expect(data).toMatchObject({ renewal_balance: 100000, delivered_amount: 50000, renewed_from_id: 'L1' })
    expect((await readLoan(db, 'L1', { today, overdueAfter: 3 })).status).toBe('renewed')
  })
})
