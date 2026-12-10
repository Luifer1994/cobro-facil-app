import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { allocatePayment, applyAllocations, loanStatusOn, nextInstallment } from '@/lib/loan'

// Mismo archivo que lee tests/Unit/PaymentAllocatorFixtureTest.php en el API: si un lado cambia, el otro falla.
const fixture = JSON.parse(readFileSync(new URL('../fixtures/payment_allocations.json', import.meta.url), 'utf8'))

describe('allocatePayment (igual que PaymentAllocator del API)', () => {
  for (const item of fixture.cases) {
    it(item.name, () => {
      expect(allocatePayment(fixture.installments, item.amount, item.today, item.mode).map(({ number, amount }) => ({ number, amount }))).toEqual(item.expected)
    })
  }

  it('marca las atrasadas', () => {
    expect(allocatePayment(fixture.installments, 35_000, "2026-12-10").map((part) => part.late)).toEqual([true, false])
  })
})

describe('loanStatusOn', () => {
  it('calcula saldo, atraso y lo de hoy como el API', () => {
    expect(loanStatusOn(fixture.installments, '2026-12-10', 3)).toMatchObject({
      balance: 95_000, overdue: 15_000, overdue_count: 1, due_today: 20_000, to_collect_today: 35_000, state: 'atrasado', days_late: 1, paid_installments: 1,
    })
  })

  it('un pago proyectado baja el saldo y mueve la próxima cuota', () => {
    const after = applyAllocations(fixture.installments, allocatePayment(fixture.installments, 35_000, '2026-12-10'))
    expect(loanStatusOn(after, '2026-12-10').balance).toBe(60_000)
    expect(nextInstallment(after)).toEqual({ due_date: '2026-12-11', owed: 20_000 })
  })
})
