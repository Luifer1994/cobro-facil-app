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

/** Más filtros del listado. `date_by`: el rango mira el día en que se prestó o el de la última cuota. */
export const LOAN_DATE_FIELDS = [
  { label: 'Prestado', value: 'start' },
  { label: 'Termina', value: 'end' },
]

export const LOAN_FREQUENCY_FILTERS = [
  { label: 'Toda frecuencia', value: null },
  { label: 'Diario', value: 'diario' },
  { label: 'Semanal', value: 'semanal' },
  { label: 'Quincenal', value: 'quincenal' },
  { label: 'Mensual', value: 'mensual' },
  { label: 'Cada N días', value: 'cada' },
]

export const LOAN_ORIGIN_FILTERS = [
  { label: 'Nuevos y renovados', value: null },
  { label: 'Solo nuevos', value: 'new' },
  { label: 'Solo renovaciones', value: 'renewal' },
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

/** Cuotas de un toque según cada cuánto paga; siempre se puede escribir otro número. */
export const INSTALLMENT_SUGGESTIONS = {
  diario: [20, 24, 30],
  semanal: [4, 8, 12],
  quincenal: [2, 4, 6],
  mensual: [1, 2, 3],
}
