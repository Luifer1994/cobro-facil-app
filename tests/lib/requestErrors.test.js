import { describe, expect, it, vi } from 'vitest'
import { describeRequestError, reportRequestError } from '@/lib/http/requestErrors'

const http = (status, message) => ({ response: { status, data: message ? { message } : {} } })

describe('errores de consultas al API', () => {
  it('no avisa lo que ya se muestra en otro lado (sin señal, sesión, no encontrado, formulario)', () => {
    expect(describeRequestError({ message: 'Network Error' })).toBeNull()
    for (const status of [401, 404, 422]) expect(describeRequestError(http(status))).toBeNull()
  })

  it('dice qué pasó: tiempo agotado, permiso, servidor', () => {
    expect(describeRequestError({ code: 'ECONNABORTED', message: 'timeout of 25000ms exceeded' }).title).toBe('El servidor tardó demasiado')
    expect(describeRequestError(http(403)).title).toBe('No tienes permiso')
    expect(describeRequestError(http(500, 'Se cayó la base')).detail).toBe('Se cayó la base')
  })

  it('el mismo aviso no se repite seguido y las consultas silenciosas no avisan', () => {
    const seen = vi.fn()
    globalThis.window = globalThis.window ?? new EventTarget()
    globalThis.CustomEvent = globalThis.CustomEvent ?? class extends Event { constructor(type, init) { super(type); this.detail = init?.detail } }
    window.addEventListener('app:request-error', seen)
    reportRequestError(http(503, 'Mantenimiento'))
    reportRequestError(http(503, 'Mantenimiento'))
    reportRequestError(http(502, 'Otra cosa'), { silent: true })
    expect(seen).toHaveBeenCalledTimes(1)
    window.removeEventListener('app:request-error', seen)
  })
})
