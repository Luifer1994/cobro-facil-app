// Mismas claves que FREQ de src/lib/loan y que el API.
export const FREQUENCY_OPTIONS = [
  { label: 'Diario', value: 'diario' },
  { label: 'Semanal', value: 'semanal' },
  { label: 'Quincenal', value: 'quincenal' },
  { label: 'Mensual', value: 'mensual' },
  { label: 'Cada N días', value: 'cada' },
]

export const ROUNDING_OPTIONS = [
  { label: '$ 100', value: 100 },
  { label: '$ 500', value: 500 },
  { label: '$ 1.000', value: 1000 },
]

export const OVERPAYMENT_OPTIONS = [
  { label: 'Abonar a la siguiente cuota', value: 'next', description: 'Ej.: cuota $ 25.000, paga $ 40.000 → mañana debe $ 10.000.' },
  { label: 'Abonar a las últimas cuotas', value: 'last', description: 'Sigue pagando igual y termina antes.' },
]

export const MAX_INTEREST_OPTIONS = 8
