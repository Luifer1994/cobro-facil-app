/** Estado del pago en el listado (chips). El API recibe `status`. */
export const PAYMENT_STATUS_FILTERS = [
  { label: 'Todos', value: 'all' },
  { label: 'Válidos', value: 'valid' },
  { label: 'Anulados', value: 'voided' },
]

export const PAYMENT_COLUMNS = [
  { field: 'client', header: 'Cliente' },
  { field: 'amountLabel', header: 'Valor' },
  { field: 'methodLabel', header: 'Medio', hideMd: true },
  { field: 'timeLabel', header: 'Hora', hideMd: true },
  { field: 'status', header: 'Estado' },
]

/** Pestañas de la ruta del día. */
export const PAYMENT_DAY_TABS = [
  { value: 'pending', label: 'Por cobrar' },
  { value: 'done', label: 'Visitados' },
]
