/** Filtros del listado (chips). El API recibe `filter`; "Activos" incluye atrasados y en mora. */
export const LOAN_FILTERS = [
  { label: 'Activos', value: 'active' },
  { label: 'Por aprobar', value: 'pending' },
  { label: 'Atrasados', value: 'late' },
  { label: 'En mora', value: 'mora' },
  { label: 'Pagados', value: 'paid' },
  { label: 'Renovados', value: 'renewed' },
  { label: 'Rechazados', value: 'rejected' },
  { label: 'Todos', value: 'all' },
]

export const LOAN_COLUMNS = [
  { field: 'client', header: 'Cliente' },
  { field: 'code', header: 'Crédito', hideMd: true },
  { field: 'balanceLabel', header: 'Saldo' },
  { field: 'progress', header: 'Avance', hideMd: true },
  { field: 'state', header: 'Estado' },
]

/** "24 cuotas diarias". Claves de FREQ en src/lib/loan y del API. */
export const LOAN_FREQUENCY_PLURAL = {
  diario: 'diarias',
  semanal: 'semanales',
  quincenal: 'quincenales',
  mensual: 'mensuales',
  cada: 'cada {n} días',
}

export const WEEKDAY_NAMES = ['Domingos', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábados']
