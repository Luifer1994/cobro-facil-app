import { country } from '@/lib/country'
import { money } from '@/lib/format'

// Mismas claves que FREQ de src/lib/loan y que el API.
export const FREQUENCY_OPTIONS = [
  { label: 'Diario', value: 'diario' },
  { label: 'Semanal', value: 'semanal' },
  { label: 'Quincenal', value: 'quincenal' },
  { label: 'Mensual', value: 'mensual' },
  { label: 'Cada N días', value: 'cada' },
]

/** A cuánto se redondea la cuota en la moneda del negocio. */
export const roundingOptions = () => country().money.roundings.map((value) => ({ label: money(value), value }))

/** Un monto redondo de la moneda del negocio (100.000 en Colombia) para los ejemplos. */
const sample = (part) => money(country().money.sample * part)

export const overpaymentOptions = () => [
  { label: 'Abonar a la siguiente cuota', value: 'next', description: `Ej.: cuota ${sample(0.25)}, paga ${sample(0.4)} → mañana debe ${sample(0.1)}.` },
  { label: 'Abonar a las últimas cuotas', value: 'last', description: 'Sigue pagando igual y termina antes.' },
]

export const MAX_INTEREST_OPTIONS = 8
