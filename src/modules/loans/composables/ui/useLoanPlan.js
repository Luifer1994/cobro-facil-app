import { computed, toValue } from 'vue'
import { useGetHolidays } from '@/modules/settings/composables/queries'
import { LOAN_FREQUENCY_PLURAL } from '@/modules/loans/constants'
import { money } from '@/lib/format'
import { loanCharges, parseDate, schedule } from '@/lib/loan'

const dateLabel = (key, withWeekday = true) => parseDate(key)
  .toLocaleDateString('es-CO', { ...(withWeekday && { weekday: 'short' }), day: 'numeric', month: 'short' })
  .replace(/\./g, '')

/**
 * Plan de cuotas en vivo al prestar o renovar: el mismo cálculo que repite el API (src/lib/loan).
 * `values`: ref con las condiciones del formulario · `context`: ref de useGetLoanContext · `renewalBalance`: saldo que se descuenta.
 * El monto es el crédito completo: la plata nueva más el saldo que debía. Se entrega la plata nueva menos los cargos
 * (`summary.breakdown` arma esa cuenta).
 * `blocker` es el mensaje que impide guardar (tope de la ruta, nada para entregar); `notice` avisa que va a quedar por aprobar.
 */
export const useLoanPlan = (values, context, renewalBalance = 0) => {
  const { holidays } = useGetHolidays()

  const plan = computed(() => {
    // Se recalcula cuando llegan los festivos oficiales (quedan registrados en lib/loan).
    if (!holidays.value) return null
    const terms = toValue(values)
    if (!terms.amount || !terms.installments_count) return null
    return schedule({
      monto: terms.amount,
      tasa: terms.interest_rate ?? 0,
      cuotas: terms.installments_count,
      frecuencia: terms.frequency,
      cadaDias: terms.every_days,
      offDays: terms.off_days,
      skipHolidays: terms.skip_holidays,
      redondeo: terms.rounding,
    })
  })

  const balance = computed(() => toValue(renewalBalance) ?? 0)
  const charges = computed(() => loanCharges(toValue(values).charges, plan.value?.monto ?? 0))
  const chargesTotal = computed(() => charges.value.reduce((sum, charge) => sum + charge.amount, 0))
  const delivered = computed(() => (plan.value?.monto ?? 0) - balance.value - chargesTotal.value)

  const summary = computed(() => {
    const value = plan.value
    if (!value) return null
    const terms = toValue(values)
    const plural = (LOAN_FREQUENCY_PLURAL[value.frecuencia] ?? '').replace('{n}', terms.every_days ?? 2)
    const last = value.cuotas[value.cuotas.length - 1]
    return {
      total: value.total,
      note: `Interés ${money(value.interes)}${toValue(context)?.settings?.show_monthly_rate ? ` · equivale a ${String(value.tasaMensual).replace('.', ',')} % mensual` : ''}`,
      split: [
        { label: `${value.cuotas.length} cuotas ${plural}`, value: value.valorCuota },
        { label: 'Última cuota', value: last?.valor ?? 0 },
      ],
      firstLabel: value.cuotas[0] ? dateLabel(value.cuotas[0].fecha) : '',
      endLabel: dateLabel(value.fin),
      daysLabel: `${value.diasPlazo} días`,
      skipped: value.saltos.map((skip) => ({ key: skip.fecha, label: `${dateLabel(skip.fecha, false)} · ${skip.motivo}` })),
      rows: value.cuotas.map((row) => ({ n: row.n, date: dateLabel(row.fecha), value: money(row.valor) })),
      delivered: Math.max(0, delivered.value),
      breakdown: [
        ...(balance.value ? [
          { label: 'Plata nueva', value: money(Math.max(0, value.monto - balance.value)) },
          { label: 'Saldo que debía', value: `+ ${money(balance.value)}` },
          { label: 'Crédito nuevo', value: money(value.monto), strong: true },
        ] : [{ label: 'Préstamo', value: money(value.monto) }]),
        ...charges.value.map((charge) => ({ label: charge.type === 'percent' ? `${charge.name} (${String(charge.value).replace('.', ',')} %)` : charge.name, value: `− ${money(charge.amount)}` })),
        { label: 'Le entregas', value: money(Math.max(0, delivered.value)), strong: true },
      ],
    }
  })

  const blocker = computed(() => {
    const value = plan.value
    const route = toValue(context)?.route
    if (!value || !route) return ''
    if (route.max_loan_amount && value.monto > route.max_loan_amount) {
      const cap = `El tope por crédito de la ruta ${route.name} es ${money(route.max_loan_amount)}`
      if (!balance.value) return `${cap}.`
      const room = route.max_loan_amount - balance.value
      return room > 0 ? `${cap}: con lo que debe, le puedes entregar hasta ${money(room)}.` : `${cap} y ya debe ${money(balance.value)}: primero tiene que abonar.`
    }
    if (balance.value && value.monto <= balance.value) {
      return 'Escribe cuánta plata nueva le entregas.'
    }
    if (delivered.value < 0 || (!balance.value && delivered.value === 0)) {
      return `No queda nada para entregar: los cargos (${money(chargesTotal.value)}) se comen la plata nueva.`
    }
    if (route.max_portfolio && route.portfolio - balance.value + value.total > route.max_portfolio) {
      return `Con este crédito la ruta pasaría su tope de dinero en la calle (${money(route.max_portfolio)}). Hoy hay ${money(route.portfolio)} por cobrar.`
    }
    return ''
  })

  const notice = computed(() => {
    const limit = toValue(context)?.lender?.loan_limit
    const amount = plan.value?.monto
    return limit && amount > limit ? `Pasa tu tope por préstamo (${money(limit)}): queda por aprobar y no se entrega hasta que lo aprueben.` : ''
  })

  return { summary, blocker, notice }
}
