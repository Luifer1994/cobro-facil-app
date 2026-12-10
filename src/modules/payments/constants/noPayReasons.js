/** Motivos del "no pagó" (las mismas claves que CollectionVisit::REASONS del API). */
export const NO_PAY_REASONS = [
  { value: 'no_money', label: 'No tenía plata' },
  { value: 'not_home', label: 'No estaba en la casa' },
  { value: 'tomorrow', label: 'Dice que pasa mañana' },
  { value: 'refused', label: 'Se niega a pagar' },
  { value: 'other', label: 'Otro motivo' },
]

export const NO_PAY_REASON_LABEL = Object.fromEntries(NO_PAY_REASONS.map((reason) => [reason.value, reason.label]))
