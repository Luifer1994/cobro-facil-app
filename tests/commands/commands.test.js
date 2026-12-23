import { beforeEach, describe, expect, it } from 'vitest'
import { createCobroDb } from '@/sync/db'
import { applyChanges } from '@/sync/engine'
import { COMMAND_STATUS, openCommands } from '@/sync/outbox'
import { collectPayment, createPayment, createNoPay, createVisitNote } from '@/modules/payments/commands'
import { createExpense } from '@/modules/expenses/commands'
import { saveLoan } from '@/modules/loans/commands'
import { saveClient } from '@/modules/clients/commands'
import { readLoan } from '@/modules/loans/local'
import { readPayment, readPaymentDay } from '@/modules/payments/local'
import { readExpenseSummary } from '@/modules/expenses/local'
import { dateKey } from '@/lib/loan'
import { optimizeRoute } from '@/lib/geo'
import { readMyBox } from '@/modules/cashSessions/local'
import { readLoanContext } from '@/modules/loans/local'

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
    routes: [{ id: 'R1', name: 'Centro', color: 'emerald', max_loan_amount: null, max_portfolio: null, sync_version: 1 }],
    payment_methods: [
      { id: 'CASH', name: 'Efectivo', is_system: true, is_active: true, sort: 0, sync_version: 1 },
      { id: 'NEQUI', name: 'Nequi', is_system: false, is_active: true, sort: 1, account_number: '3001234567', sync_version: 1 },
      // Cuenta personal de U1 (su Nequi): su saldo es parte de su caja.
      { id: 'MYNEQUI', name: 'Nequi de U1', is_system: false, owner_id: 'U1', is_active: true, sort: 2, sync_version: 1 },
      // Del negocio, asignado solo a otra persona: U1 no lo ve al cobrar.
      { id: 'BANCO', name: 'Banco', is_system: false, user_ids: ['U2'], is_active: true, sort: 3, sync_version: 1 },
    ],
    cash_sessions: [{
      id: 'BOX', user_id: 'U1', collection_route_id: 'R1', status: 'open', base_amount: 1100000, top_ups: 0, sync_version: 1,
      accounts: [{ payment_method_id: 'CASH', base_amount: 1000000, top_ups: 0 }, { payment_method_id: 'MYNEQUI', base_amount: 100000, top_ups: 0 }],
    }],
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

describe('prestar sin señal sin haber abierto la pantalla con señal', () => {
  it('el celular arma las reglas y los medios de entrega (su efectivo y su cuenta; no los del negocio)', async () => {
    const context = await readLoanContext(db, { routeId: 'R1', userId: 'U1', today })
    expect(context.route?.id).toBe('R1')
    expect(context.settings.frequencies.length).toBeGreaterThan(0)
    expect(context.payment_methods.map((m) => m.id)).toEqual(['CASH', 'MYNEQUI'])
    // Quien maneja la plata del negocio también entrega desde las cuentas del negocio.
    expect((await readLoanContext(db, { routeId: 'R1', userId: 'U1', business: true, today })).payment_methods.map((m) => m.id)).toContain('NEQUI')
  })
})

describe('orden de la ruta en el mapa', () => {
  it('deshace los cruces: el recorrido queda más corto que el del más cercano y sin repetir paradas', async () => {
    const { orderByProximity, straightDistance } = await import('@/lib/geo')
    const start = { lat: 10.96, lng: -74.80 }
    let seed = 7
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    const stops = Array.from({ length: 200 }, (_, i) => ({ id: i, lat: 10.95 + rand() * 0.04, lng: -74.82 + rand() * 0.04 }))
    const length = (path) => path.reduce((sum, p, i) => sum + straightDistance(i ? path[i - 1] : start, p), 0)
    const greedy = orderByProximity(start, stops)
    const better = optimizeRoute(start, stops, { budgetMs: 500 })
    expect(new Set(better.map((p) => p.id)).size).toBe(200)
    expect(length(better)).toBeLessThan(length(greedy))
  })

  it('las próximas 10 son siempre la más cercana y luego la siguiente más cercana', async () => {
    const { orderByProximity } = await import('@/lib/geo')
    const start = { lat: 10.96, lng: -74.80 }
    let seed = 11
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    const stops = Array.from({ length: 150 }, (_, i) => ({ id: i, lat: 10.95 + rand() * 0.04, lng: -74.82 + rand() * 0.04 }))
    const greedy = orderByProximity(start, stops).slice(0, 10).map((p) => p.id)
    const route = optimizeRoute(start, stops, { keepNearest: 10, budgetMs: 300 }).slice(0, 10).map((p) => p.id)
    expect(route).toEqual(greedy)
  })
})

describe('mismo id dos veces', () => {
  it('no encola dos cobros con el mismo id (dos toques o la pantalla reutilizada)', async () => {
    await createPayment(db, { id: 'PDUP', loanId: 'L1', amount: 1000, methodId: 'CASH' }, session)
    await createPayment(db, { id: 'PDUP', loanId: 'L1', amount: 1000, methodId: 'CASH' }, session)
    expect((await openCommands(db)).filter((c) => c.entity_id === 'PDUP')).toHaveLength(1)
  })
})

describe('Mi caja con la cuenta del servidor (todas sus rutas)', () => {
  it('usa lo que manda el servidor y encima solo lo que aún no sube (sin contar dos veces lo ya subido)', async () => {
    // Lo que ya está en el servidor: cobró 300.000 en efectivo en otra ruta (no está en este celular).
    await db.meta.put({ key: 'my_box', value: {
      id: 'BOX', as_of: new Date().toISOString(),
      totals: {
        accounts: [
          { payment_method_id: 'CASH', name: 'Efectivo', is_system: true, base: 1000000, top_ups: 0, collected: 300000, lent: 0, expenses: 0, expected: 1300000 },
          { payment_method_id: 'MYNEQUI', name: 'Nequi de U1', is_system: false, base: 100000, top_ups: 0, collected: 0, lent: 0, expenses: 0, expected: 100000 },
        ],
        other_methods: [], cash_payments: 4, loans: 0, expenses_count: 0, lent_other: 0, expenses_other: 0,
      },
    } })
    // Un pago ya subido (en la copia, sin _sync): ya viene en la cuenta del servidor, no se vuelve a sumar.
    await db.payments.put({ id: 'PSERVER', loan_id: 'L1', amount: 50000, status: 'valid', payment_method_id: 'CASH', collected_by_id: 'U1', collection_route_id: 'R1', recorded_at: new Date().toISOString(), sync_version: 9 })
    const before = await readMyBox(db, { userId: 'U1', today })
    expect(before.totals.source).toBe('server')
    expect(before.expected).toBe(1400000)
    // Uno nuevo sin señal: se suma encima.
    await createPayment(db, { id: 'PNEW', loanId: 'L1', amount: 20000, methodId: 'CASH' }, session)
    const after = await readMyBox(db, { userId: 'U1', today })
    expect(after.expected).toBe(1420000)
    // Va a la cuenta correcta (efectivo), no a otra.
    const account = (id) => after.totals.accounts.find((row) => row.payment_method_id === id)
    expect(account('CASH').collected).toBe(320000)
    expect(account('MYNEQUI').collected).toBe(0)
    expect(after.totals.cash_payments).toBe(5)
    // Y para gastar alcanza lo de la otra ruta: tiene 1.320.000 en efectivo.
    await expect(createExpense(db, { id: 'EXBIG', categoryId: 'GAS', amount: 1300000, evidence: new Blob(['x'], { type: 'image/jpeg' }) }, session)).resolves.toBeTruthy()
  })
})

describe('gasto con medios de pago', () => {
  it('sin medios va todo en efectivo; con efectivo + su Nequi sale de cada cuenta de su caja', async () => {
    await createExpense(db, { id: 'EX1', categoryId: 'FOOD', amount: 4000 }, session)
    let [command] = await openCommands(db)
    expect(command.payload.payments).toEqual([{ payment_method_id: 'CASH', amount: 4000 }])
    const before = await readMyBox(db, { userId: 'U1', today })
    await createExpense(db, { id: 'EX2', categoryId: 'FOOD', amount: 6000, parts: [{ methodId: 'CASH', amount: 2000 }, { methodId: 'MYNEQUI', amount: 4000 }] }, session)
    command = (await openCommands(db)).find((c) => c.entity_id === 'EX2')
    expect(command.payload.payments).toEqual([{ payment_method_id: 'CASH', amount: 2000 }, { payment_method_id: 'MYNEQUI', amount: 4000 }])
    const after = await readMyBox(db, { userId: 'U1', today })
    const account = (box, id) => box.totals.accounts.find((row) => row.payment_method_id === id)
    expect(account(before, 'CASH').expected - account(after, 'CASH').expected).toBe(2000)
    expect(account(before, 'MYNEQUI').expected - account(after, 'MYNEQUI').expected).toBe(4000)
    expect(before.expected - after.expected).toBe(6000)
  })

  it('no gasta con cuentas del negocio ni más de lo que tiene en la cuenta', async () => {
    await expect(createExpense(db, { id: 'EX3', categoryId: 'FOOD', amount: 5000, parts: [{ methodId: 'NEQUI', amount: 5000 }] }, session)).rejects.toThrow('Ese medio no es tuyo')
    await expect(createExpense(db, { id: 'EX4', categoryId: 'GAS', amount: 150000, parts: [{ methodId: 'MYNEQUI', amount: 150000 }], evidence: new Blob(['x'], { type: 'image/jpeg' }) }, session)).rejects.toThrow('En Nequi de U1 tienes $')
  })

  it('los medios deben sumar el gasto y sin repetir', async () => {
    await expect(createExpense(db, { id: 'EX5', categoryId: 'FOOD', amount: 5000, parts: [{ methodId: 'CASH', amount: 1000 }, { methodId: 'MYNEQUI', amount: 1000 }] }, session)).rejects.toThrow('Los medios suman $')
    await expect(createExpense(db, { id: 'EX6', categoryId: 'FOOD', amount: 2000, parts: [{ methodId: 'CASH', amount: 1000 }, { methodId: 'CASH', amount: 1000 }] }, session)).rejects.toThrow('No repitas')
  })

  it('al cobrar no ve los medios del negocio asignados a otra persona', async () => {
    await expect(createPayment(db, { id: 'P20', loanId: 'L1', amount: 1000, methodId: 'BANCO' }, session)).rejects.toThrow('no lo tienes asignado')
    const { data } = await createPayment(db, { id: 'P21', loanId: 'L1', amount: 1000, methodId: 'MYNEQUI' }, session)
    expect(data.amount).toBe(1000)
    const box = await readMyBox(db, { userId: 'U1', today })
    expect(box.totals.accounts.find((row) => row.payment_method_id === 'MYNEQUI').collected).toBe(1000)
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

  it('un cliente de otra ruta (no está en el celular) se edita y se le presta', async () => {
    await saveClient(db, { id: 'C9', document_number: '777888', name: 'De otra ruta', remove_photo: true, editing: true }, session)
    const [edit] = await openCommands(db)
    expect(edit.type).toBe('client.update')
    expect(edit.payload.remove_photo).toBe(true)
    expect(edit.payload).not.toHaveProperty('editing')

    await expect(saveLoan(db, { id: 'L8', client_id: 'C8', ...terms }, { context, session })).rejects.toThrow('Busca y elige el cliente')
    await saveLoan(db, { id: 'L9', client_id: 'C8', client: { id: 'C8', name: 'Marta', document_number: '999000' }, ...terms }, { context, session })
    const loan = (await openCommands(db)).find((command) => command.entity_id === 'L9')
    expect(loan.payload.client_id).toBe('C8')
    expect(loan.payload).not.toHaveProperty('client')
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

describe('caja abierta', () => {
  it('sin caja abierta nadie cobra, gasta ni presta: tampoco el administrador (a él le dice que la abra en Liquidación)', async () => {
    await db.cash_sessions.clear()
    await expect(createPayment(db, { id: 'P9', loanId: 'L1', amount: 1000, methodId: 'CASH' }, session)).rejects.toThrow('pide en la oficina')
    await expect(createExpense(db, { id: 'E9', categoryId: 'FOOD', amount: 1000 }, session)).rejects.toThrow('No tienes la caja abierta')
    await expect(createPayment(db, { id: 'P10', loanId: 'L1', amount: 1000, methodId: 'CASH' }, { ...session, canSettle: true })).rejects.toThrow('ábrela en Liquidación')
  })

  it('la caja es del usuario, no de la ruta: abierta desde otra ruta (o sin ruta) también sirve', async () => {
    await db.cash_sessions.clear()
    await db.cash_sessions.put({ id: 'BOX2', user_id: 'U1', collection_route_id: null, status: 'open', base_amount: 0, top_ups: 0, sync_version: 1 })
    const { data } = await createPayment(db, { id: 'P11', loanId: 'L1', amount: 1000, methodId: 'CASH' }, session)
    expect(data.amount).toBe(1000)
  })

  it('la caja de otra persona no sirve', async () => {
    await db.cash_sessions.clear()
    await db.cash_sessions.put({ id: 'BOX3', user_id: 'U2', collection_route_id: null, status: 'open', base_amount: 0, top_ups: 0, sync_version: 1 })
    await expect(createPayment(db, { id: 'P12', loanId: 'L1', amount: 1000, methodId: 'CASH' }, session)).rejects.toThrow('No tienes la caja abierta')
  })
})

describe('collectPayment con varios medios', () => {
  it('una parte en efectivo y otra en Nequi: dos pagos unidos, en orden y un recibo con las dos', async () => {
    const { data } = await collectPayment(db, {
      id: 'G1-A', groupId: 'G1', loanId: 'L1',
      parts: [{ methodId: 'CASH', amount: 20000, isCash: true }, { methodId: 'NEQUI', amount: 15000, isCash: false }],
      evidence: new Blob(['x'], { type: 'image/jpeg' }),
    }, session)
    const commands = await openCommands(db)
    expect(commands.map((c) => [c.payload.payment_method_id, c.payload.amount, c.payload.group_id, c.files.length])).toEqual([['CASH', 20000, 'G1', 0], ['NEQUI', 15000, 'G1', 1]])
    // La segunda parte se reparte sobre el crédito con la primera ya aplicada.
    expect(commands[0].preview.payments[0].allocations).toEqual([{ number: 2, amount: 20000, late: true }])
    expect(commands[1].preview.payments[0].allocations).toEqual([{ number: 3, amount: 15000, late: false }])
    const receipt = await readPayment(db, data.id, { today })
    expect(receipt.group_total).toBe(35000)
    expect(receipt.group.map((part) => part.method)).toEqual(['Efectivo', 'Nequi'])
    expect(receipt.group_allocations.map((part) => [part.number, part.amount])).toEqual([[2, 20000], [3, 15000]])
  })

  it('Mi caja: el efectivo suma a lo que entrega y Nequi va aparte', async () => {
    const before = await readMyBox(db, { userId: 'U1', today })
    await collectPayment(db, {
      id: 'G3-A', groupId: 'G3', loanId: 'L1',
      parts: [{ methodId: 'CASH', amount: 20000, isCash: true }, { methodId: 'NEQUI', amount: 15000, isCash: false }],
      evidence: new Blob(['x'], { type: 'image/jpeg' }),
    }, session)
    const after = await readMyBox(db, { userId: 'U1', today })
    expect(after.totals.cash_collected - before.totals.cash_collected).toBe(20000)
    expect(after.expected - before.expected).toBe(20000)
    expect(after.totals.other_methods.find((m) => m.id === 'NEQUI')?.amount).toBe(15000)
    expect(after.movements.slice(0, 2).every((m) => m.sync === 'pending')).toBe(true)
    // Otra persona no tiene caja.
    expect(await readMyBox(db, { userId: 'U2', today })).toBeNull()
  })

  it('no deja repetir el mismo medio', async () => {
    await expect(collectPayment(db, { id: 'G2-A', groupId: 'G2', loanId: 'L1', parts: [{ methodId: 'CASH', amount: 1000 }, { methodId: 'CASH', amount: 1000 }] }, session)).rejects.toThrow('No repitas el mismo medio')
  })
})
