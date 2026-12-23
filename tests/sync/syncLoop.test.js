import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createCobroDb } from '@/sync/db'
import { enqueue } from '@/sync/outbox'
import { markUnreachable, network } from '@/sync/network'

const api = vi.hoisted(() => ({ pullPage: vi.fn(), pushBatch: vi.fn(), pingServer: vi.fn(), pushPositions: vi.fn() }))
vi.mock('@/sync/engine/syncApi', () => ({ ...api, SYNC_TIMEOUTS: {} }))

const { settled, startSync, stopSync, syncState } = await import('@/sync/engine')

/** Deja correr IndexedDB (usa setImmediate) y las promesas, con los relojes quietos. */
const flush = async () => {
  for (let i = 0; i < 40; i += 1) await new Promise((resolve) => setImmediate(resolve))
  await settled()
}
const pass = async (ms) => {
  await vi.advanceTimersByTimeAsync(ms)
  await flush()
}

let db
let seq = 0
beforeEach(async () => {
  vi.stubGlobal('document', { visibilityState: 'visible', addEventListener: () => {}, removeEventListener: () => {} })
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] })
  Object.values(api).forEach((fn) => fn.mockReset())
  api.pingServer.mockResolvedValue({})
  api.pullPage.mockResolvedValue({ cursor: 1, has_more: false, changes: {}, deletions: [] })
  api.pushBatch.mockImplementation(async ({ commands }) => ({ results: commands.map((command) => ({ id: command.id, status: 'applied' })) }))
  Object.assign(network, { device: true, reachable: true, simulatedOffline: false })
  db = createCobroDb(`loop_${seq++}`)
  await db.open()
  await startSync({ db, routeId: 'R1' })
  await flush()
})
afterEach(() => {
  stopSync()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const pay = () => enqueue(db, { type: 'payment.create', entityId: crypto.randomUUID(), payload: { amount: 1 }, routeId: 'R1' })

describe('el motor de sincronización', () => {
  it('si algo marcó "sin señal" con la red prendida, se recupera solo y sube lo pendiente', async () => {
    markUnreachable()
    await pay()
    await flush()
    expect(await db.outbox.count()).toBe(1)

    await pass(61_000)
    expect(api.pingServer).toHaveBeenCalled()
    expect(network.reachable).toBe(true)
    expect(await db.outbox.count()).toBe(0)
  })

  it('un 401 que no cerró la sesión no deja el motor apagado', async () => {
    api.pushBatch.mockRejectedValueOnce({ response: { status: 401 } })
    await pay()
    await flush()
    expect(syncState.phase).toBe('paused')

    await pass(61_000)
    expect(await db.outbox.count()).toBe(0)
    expect(syncState.phase).toBe('idle')
  })

  it('una descarga de la ruta anterior no marca lista la ruta nueva', async () => {
    let finish
    api.pullPage.mockImplementationOnce(() => new Promise((resolve) => { finish = () => resolve({ cursor: 9, has_more: false, changes: {}, deletions: [] }) }))
    await vi.advanceTimersByTimeAsync(60_000)
    for (let i = 0; i < 40; i += 1) await new Promise((resolve) => setImmediate(resolve))
    api.pullPage.mockRejectedValue(new Error('Network Error'))
    await startSync({ db, routeId: 'R2' })
    finish()
    await flush()
    await flush()
    expect(syncState.ready).toBe(false)
  })
})
