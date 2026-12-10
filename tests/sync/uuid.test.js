import { describe, expect, it } from 'vitest'
import { shortId, uuidv7 } from '@/sync/outbox'

describe('uuidv7', () => {
  it('es un UUID versión 7 válido', () => {
    expect(uuidv7()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  })

  it('ordena por hora de creación, también dentro del mismo milisegundo', () => {
    const ids = Array.from({ length: 500 }, () => uuidv7(1_700_000_000_000))
    const later = uuidv7(1_700_000_000_001 + 10)
    expect([...ids].sort()).toEqual(ids)
    expect(later > ids.at(-1)).toBe(true)
  })

  it('da un número corto para el recibo', () => {
    expect(shortId('0193a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b')).toBe('2E3F4A5B')
  })
})
