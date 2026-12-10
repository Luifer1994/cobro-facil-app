import { describe, expect, it } from 'vitest'
import { backoffDelay } from '@/sync/engine'

describe('backoffDelay', () => {
  it('crece y se queda en 5 minutos', () => {
    const middle = () => 0.5
    expect([0, 1, 2, 3, 4, 9].map((attempt) => backoffDelay(attempt, middle))).toEqual([5_000, 15_000, 60_000, 180_000, 300_000, 300_000])
  })

  it('mete azar de ±20 %', () => {
    expect(backoffDelay(0, () => 0)).toBe(4_000)
    expect(backoffDelay(0, () => 0.9999)).toBeLessThanOrEqual(6_000)
  })
})
