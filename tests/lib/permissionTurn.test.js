import { describe, expect, it } from 'vitest'
import { inPermissionTurn } from '@/lib/native/permissionTurn'

const deferred = () => { let resolve, reject; const promise = new Promise((a, b) => { resolve = a; reject = b }); return { promise, resolve, reject } }
const settle = () => new Promise((resolve) => setTimeout(resolve))

describe('inPermissionTurn', () => {
  it('no abre el segundo cuadro hasta que respondan el primero', async () => {
    const first = deferred()
    const opened = []
    const a = inPermissionTurn(() => { opened.push('notificaciones'); return first.promise })
    const b = inPermissionTurn(async () => { opened.push('ubicación'); return 'granted' })
    await settle()
    expect(opened).toEqual(['notificaciones'])
    first.resolve('denied')
    expect(await a).toBe('denied')
    expect(await b).toBe('granted')
    expect(opened).toEqual(['notificaciones', 'ubicación'])
  })

  it('si uno falla, el siguiente igual sale', async () => {
    const failed = inPermissionTurn(async () => { throw new Error('sin plugin') })
    await expect(failed).rejects.toThrow('sin plugin')
    expect(await inPermissionTurn(async () => 'granted')).toBe('granted')
  })
})
