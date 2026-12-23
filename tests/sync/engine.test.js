import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createCobroDb, getMeta } from '@/sync/db'
import { COMMAND_STATUS, enqueue, openCommands, retryCommand } from '@/sync/outbox'

const api = vi.hoisted(() => ({ pullPage: vi.fn(), pushBatch: vi.fn(), pingServer: vi.fn(), pushPositions: vi.fn() }))
vi.mock('@/sync/engine/syncApi', () => ({ ...api, SYNC_TIMEOUTS: {} }))

const { applyChanges, pullChanges, pushOutbox } = await import('@/sync/engine')

let db
let seq = 0
beforeEach(async () => {
  db = createCobroDb(`test_${seq++}`)
  await db.open()
  Object.values(api).forEach((fn) => fn.mockReset())
})

const payment = (overrides = {}) => enqueue(db, {
  type: 'payment.create', entityId: crypto.randomUUID(), payload: { loan_id: 'L1', amount: 50_000 }, routeId: 'R1', ...overrides,
})

describe('applyChanges', () => {
  it('no pisa una versión más nueva con una más vieja', async () => {
    await applyChanges(db, { loans: [{ id: 'L1', sync_version: 10, balance: 100 }] })
    await applyChanges(db, { loans: [{ id: 'L1', sync_version: 8, balance: 999 }] })
    expect((await db.loans.get('L1')).balance).toBe(100)
    await applyChanges(db, { loans: [{ id: 'L1', sync_version: 11, balance: 50 }] }, [{ table: 'payments', id: 'nada' }])
    expect((await db.loans.get('L1')).balance).toBe(50)
  })

  it('borra lo que el servidor borró', async () => {
    await applyChanges(db, { payments: [{ id: 'P1', sync_version: 1 }] })
    await applyChanges(db, {}, [{ table: 'payments', id: 'P1' }])
    expect(await db.payments.count()).toBe(0)
  })
})

describe('pushOutbox', () => {
  it('sube en orden, guarda lo del servidor y saca los aceptados', async () => {
    const first = await payment()
    const second = await payment()
    api.pushBatch.mockImplementation(async ({ commands }) => ({
      results: commands.map((command) => ({ id: command.id, status: 'applied', changes: { payments: [{ id: command.entity_id, sync_version: 5 }] } })),
    }))
    const { sent } = await pushOutbox(db)
    expect(sent).toBe(2)
    expect(api.pushBatch.mock.calls[0][0].commands.map((command) => command.id)).toEqual([first.id, second.id])
    expect(await db.outbox.count()).toBe(0)
    expect(await db.payments.count()).toBe(2)
  })

  it('cuenta lo que el servidor aceptó distinto (el cliente ya existía)', async () => {
    const client = await enqueue(db, { type: 'client.create', entityId: 'C-celular', payload: {}, label: 'Juan Pérez', routeId: 'R1' })
    api.pushBatch.mockResolvedValue({ results: [{ id: client.id, status: 'applied', notice: 'Ya estaba registrado', changes: { clients: [{ id: 'C-oficina', sync_version: 4 }] } }] })
    const { notices } = await pushOutbox(db)
    expect(notices).toEqual([{ id: client.id, type: 'client.create', label: 'Juan Pérez', message: 'Ya estaba registrado' }])
    expect((await db.clients.toArray()).map((row) => row.id)).toEqual(['C-oficina'])
  })

  it('un rechazado va a revisión y bloquea a los que dependen de él', async () => {
    const loan = await enqueue(db, { type: 'loan.create', entityId: 'L9', payload: {}, routeId: 'R1' })
    const dependent = await payment({ dependsOn: [loan.id] })
    api.pushBatch.mockImplementationOnce(async () => ({ results: [{ id: loan.id, status: 'rejected', message: 'Pasa el tope' }, { id: dependent.id, status: 'retry' }] }))
    api.pushBatch.mockResolvedValue({ results: [] })
    await pushOutbox(db)
    await pushOutbox(db)
    expect((await db.outbox.get(loan.id)).status).toBe(COMMAND_STATUS.rejected)
    expect((await db.outbox.get(loan.id)).error).toBe('Pasa el tope')
    expect((await db.outbox.get(dependent.id)).status).toBe(COMMAND_STATUS.blocked)
  })

  it('al reintentar el rechazado, los que dependían de él también suben', async () => {
    const loan = await enqueue(db, { type: 'loan.create', entityId: 'L9', payload: {}, routeId: 'R1' })
    const dependent = await payment({ dependsOn: [loan.id] })
    await db.outbox.update(loan.id, { status: COMMAND_STATUS.rejected })
    await pushOutbox(db)
    expect((await db.outbox.get(dependent.id)).status).toBe(COMMAND_STATUS.blocked)
    expect(api.pushBatch).not.toHaveBeenCalled()

    await retryCommand(db, loan.id)
    api.pushBatch.mockImplementation(async ({ commands }) => ({ results: commands.map((command) => ({ id: command.id, status: 'applied' })) }))
    expect((await pushOutbox(db)).sent).toBe(2)
    expect(await db.outbox.count()).toBe(0)
  })

  it('con "retry" se detiene y lo deja por subir', async () => {
    const command = await payment()
    api.pushBatch.mockResolvedValue({ results: [{ id: command.id, status: 'retry' }] })
    const { stalled } = await pushOutbox(db)
    expect(stalled).toBe(true)
    expect((await db.outbox.get(command.id)).status).toBe(COMMAND_STATUS.pending)
    expect((await db.outbox.get(command.id)).attempts).toBe(1)
  })

  it('un error de red sale como excepción y no toca la bandeja', async () => {
    await payment()
    api.pushBatch.mockRejectedValue(Object.assign(new Error('Network Error'), { code: 'ERR_NETWORK' }))
    await expect(pushOutbox(db)).rejects.toThrow('Network Error')
    expect((await openCommands(db)).length).toBe(1)
  })

  it('lotes de 25 como máximo', async () => {
    for (let i = 0; i < 30; i++) await payment()
    api.pushBatch.mockImplementation(async ({ commands }) => ({ results: commands.map((command) => ({ id: command.id, status: 'duplicate' })) }))
    await pushOutbox(db)
    expect(api.pushBatch.mock.calls.map(([call]) => call.commands.length)).toEqual([25, 5])
  })

  it('manda las fotos con su comando', async () => {
    const photo = new Blob(['x'], { type: 'image/jpeg' })
    const command = await payment({ files: { evidence: photo } })
    api.pushBatch.mockImplementation(async ({ commands }) => ({ results: commands.map((row) => ({ id: row.id, status: 'applied' })) }))
    await pushOutbox(db)
    expect(Object.keys(api.pushBatch.mock.calls[0][0].filesByCommand[command.id])).toEqual(['evidence'])
    expect(await db.files.count()).toBe(0)
  })
})

describe('pullChanges', () => {
  it('baja por páginas y guarda el cursor', async () => {
    api.pullPage
      .mockResolvedValueOnce({ changes: { loans: [{ id: 'L1', sync_version: 1 }] }, deletions: [], cursor: 1, has_more: true })
      .mockResolvedValueOnce({ changes: { clients: [{ id: 'C1', sync_version: 2 }] }, deletions: [], cursor: 2, has_more: false })
    await pullChanges(db, { routeId: 'R1' })
    expect(api.pullPage.mock.calls.map(([call]) => call.cursor)).toEqual([0, 1])
    expect(await getMeta(db, 'cursor')).toBe(2)
    expect(await db.loans.count()).toBe(1)
    expect(await db.clients.count()).toBe(1)
  })

  it('al cambiar de ruta borra la copia pero no la bandeja', async () => {
    api.pullPage.mockResolvedValue({ changes: { loans: [{ id: 'L1', sync_version: 1 }] }, deletions: [], cursor: 1, has_more: false })
    await pullChanges(db, { routeId: 'R1' })
    await payment()
    api.pullPage.mockResolvedValue({ changes: {}, deletions: [], cursor: 7, has_more: false })
    await pullChanges(db, { routeId: 'R2' })
    expect(api.pullPage.mock.calls.at(-1)[0].cursor).toBe(0)
    expect(await db.loans.count()).toBe(0)
    expect(await db.outbox.count()).toBe(1)
  })

  it('si se cae la señal al cambiar de ruta, la ruta nueva no queda como lista', async () => {
    api.pullPage.mockResolvedValue({ cursor: 3, has_more: false, changes: {}, deletions: [] })
    await pullChanges(db, { routeId: 'R1' })
    expect(await getMeta(db, 'bootstrapped')).toBe(true)

    api.pullPage.mockRejectedValue(new Error('Network Error'))
    await expect(pullChanges(db, { routeId: 'R2' })).rejects.toThrow()
    expect(await getMeta(db, 'bootstrapped')).toBe(false)
    expect(await getMeta(db, 'cursor')).toBe(0)
  })

  it('si cambian sus permisos baja la copia de nuevo, sin tocar la bandeja', async () => {
    api.pullPage.mockResolvedValue({ scope: 'route', changes: { clients: [{ id: 'C1', sync_version: 1 }] }, deletions: [], cursor: 5, has_more: false })
    await pullChanges(db, { routeId: 'R1' })
    await payment()
    api.pullPage.mockClear()
    api.pullPage.mockResolvedValue({ scope: 'route+clients', changes: { clients: [{ id: 'C1', sync_version: 1 }, { id: 'C2', sync_version: 2 }] }, deletions: [], cursor: 5, has_more: false })
    await pullChanges(db, { routeId: 'R1' })
    await pullChanges(db, { routeId: 'R1' })
    expect(api.pullPage.mock.calls.map(([call]) => call.cursor)).toEqual([5, 0, 5])
    expect(await db.clients.count()).toBe(2)
    expect(await db.outbox.count()).toBe(1)
  })

  it('con reset empieza de cero', async () => {
    api.pullPage.mockResolvedValueOnce({ changes: { loans: [{ id: 'L1', sync_version: 1 }] }, deletions: [], cursor: 1, has_more: false })
    await pullChanges(db, { routeId: 'R1' })
    api.pullPage
      .mockResolvedValueOnce({ reset: true, changes: {}, deletions: [], cursor: 0, has_more: false })
      .mockResolvedValueOnce({ changes: { loans: [{ id: 'L2', sync_version: 3 }] }, deletions: [], cursor: 3, has_more: false })
    await pullChanges(db, { routeId: 'R1' })
    expect((await db.loans.toArray()).map((loan) => loan.id)).toEqual(['L2'])
  })
})
