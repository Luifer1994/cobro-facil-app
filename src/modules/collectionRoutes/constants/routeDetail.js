/** Pestañas del detalle de una ruta; cada una sale si el usuario tiene su permiso. */
export const ROUTE_DETAIL_TABS = [
  { value: 'loans', label: 'Créditos', permission: 'loans-list' },
  { value: 'payments', label: 'Cobros', permission: 'payments-list' },
  { value: 'expenses', label: 'Gastos', permission: 'expenses-list' },
]

/** Columnas de los cobros de una ruta (un periodo: va el día y la hora). */
export const ROUTE_PAYMENT_COLUMNS = [
  { field: 'client', header: 'Cliente' },
  { field: 'amountLabel', header: 'Valor' },
  { field: 'methodLabel', header: 'Medio', hideMd: true },
  { field: 'whenLabel', header: 'Cuándo', hideMd: true },
  { field: 'status', header: 'Estado' },
]
