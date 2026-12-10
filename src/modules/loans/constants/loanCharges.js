/** Cómo se calcula un cargo al prestar. Claves de App\Support\LoanCharges en el API. */
export const LOAN_CHARGE_TYPES = [
  { label: '%', value: 'percent' },
  { label: '$', value: 'fixed' },
]

export const MAX_LOAN_CHARGES = 5

/** Partes en que se puede repartir la entrega del dinero (efectivo + Nequi…). */
export const MAX_DELIVERY_PARTS = 5
