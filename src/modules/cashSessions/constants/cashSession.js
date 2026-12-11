/** Las filas de la cuenta de una caja (docs/design-system: liquidacion-detalle). */
export const CASH_ROWS = [
  { key: 'base', op: '◦', label: 'Base con la que salió', tone: 'bg-muted text-foreground' },
  { key: 'top_ups', op: '+', label: 'Recargas de base', tone: 'bg-success-soft text-success' },
  { key: 'cash_collected', op: '+', label: 'Cobrado en efectivo', tone: 'bg-success-soft text-success' },
  { key: 'lent_cash', op: '−', label: 'Créditos entregados en efectivo', tone: 'bg-danger-soft text-danger' },
  { key: 'expenses', op: '−', label: 'Gastos pagados en efectivo', tone: 'bg-danger-soft text-danger' },
]

/** Movimientos de "Mi caja": ícono y tono por tipo. */
export const MOVEMENT_KIND = {
  payment: { label: 'Cobro', icon: 'icon-[solar--wallet-money-linear]', tone: 'accent' },
  loan: { label: 'Crédito entregado', icon: 'icon-[solar--hand-money-linear]', tone: 'muted' },
  expense: { label: 'Gasto', icon: 'icon-[solar--gas-station-linear]', tone: 'danger' },
}

/** Historial de cajas: columnas de la tabla. */
export const CASH_HISTORY_COLUMNS = [
  { field: 'collector', header: 'Persona' },
  { field: 'dayLabel', header: 'Día' },
  { field: 'hours', header: 'Horario', hideMd: true },
  { field: 'expectedLabel', header: 'Debía entregar', hideMd: true },
  { field: 'countedLabel', header: 'Entregó' },
  { field: 'difference', header: 'Resultado' },
]

/** Partes de la cuenta de cada cuenta de la caja (CashAccountsList): de dónde sale lo que debería tener. */
export const ACCOUNT_PARTS = [
  { key: 'base', label: 'Base', tone: 'bg-muted text-foreground' },
  { key: 'top_ups', label: '+ Recargas', tone: 'bg-success-soft text-success' },
  { key: 'collected', label: '+ Recibió', tone: 'bg-success-soft text-success' },
  { key: 'lent', label: '− Prestó', tone: 'bg-danger-soft text-danger' },
  { key: 'expenses', label: '− Gastó', tone: 'bg-danger-soft text-danger' },
]
