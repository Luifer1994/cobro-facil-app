import { computed, toValue } from 'vue'
import { useGetHolidays } from '@/modules/settings/composables/queries'
import { LOAN_FREQUENCY_PLURAL } from '@/modules/loans/constants'
import { money } from '@/lib/format'
import { parseDate, schedule } from '@/lib/loan'

const dateLabel = (key, withWeekday = true) => parseDate(key)
  .toLocaleDateString('es-CO', { ...(withWeekday && { weekday: 'short' }), day: 'numeric', month: 'short' })
  .replace(/\./g, '')

/**
 * Plan de cuotas en vivo para nuevo crédito y renovar: el mismo cálculo que repite el API (src/lib/loan).
 * `values`: ref con las condiciones del formulario · `context`: ref de useGetLoanContext · `renewalBalance`: saldo que se descuenta.
 * `blocker` es el mensaje que impide guardar (tope de la ruta); `notice` avisa que va a quedar por aprobar.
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
      delivered: Math.max(0, value.monto - balance.value),
    }
  })

  const blocker = computed(() => {
    const value = plan.value
    const route = toValue(context)?.route
    if (!value || !route) return ''
    if (route.max_loan_amount && value.monto > route.max_loan_amount) {
      return `El tope por crédito de la ruta ${route.name} es ${money(route.max_loan_amount)}.`
    }
    if (balance.value && value.monto <= balance.value) {
      return `El nuevo monto tiene que ser mayor que el saldo que debe (${money(balance.value)}).`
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
