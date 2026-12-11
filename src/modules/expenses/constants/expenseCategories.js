/** Ícono y tono de cada categoría de gasto (mismas claves que ExpenseCategory::ICONS del API). */
export const EXPENSE_ICONS = {
  fuel: { icon: 'icon-[solar--gas-station-linear]', tone: 'bg-accent-soft text-accent-soft-foreground', label: 'Gasolina' },
  food: { icon: 'icon-[solar--chef-hat-linear]', tone: 'bg-primary-soft text-primary-soft-foreground', label: 'Comida' },
  phone: { icon: 'icon-[solar--smartphone-linear]', tone: 'bg-muted text-foreground', label: 'Recarga' },
  parking: { icon: 'icon-[solar--car-linear]', tone: 'bg-muted text-foreground', label: 'Parqueo' },
  moto: { icon: 'icon-[solar--scooter-linear]', tone: 'bg-muted text-foreground', label: 'Moto' },
  other: { icon: 'icon-[solar--menu-dots-circle-linear]', tone: 'bg-muted text-foreground', label: 'Otro' },
}

export const expenseIcon = (key) => EXPENSE_ICONS[key] ?? EXPENSE_ICONS.other

export const EXPENSE_ICON_OPTIONS = Object.entries(EXPENSE_ICONS).map(([value, item]) => ({ value, label: item.label, icon: item.icon }))

/** Rango de la lista de gastos (docs/design-system: gastos). */
/** Estado de los gastos (filtro del listado). */
export const EXPENSE_STATUS_FILTERS = [
  { label: 'Válidos', value: 'valid' },
  { label: 'Anulados', value: 'voided' },
  { label: 'Todos los estados', value: 'all' },
]

/** Columnas de la tabla de gastos (escritorio). */
export const EXPENSE_COLUMNS = [
  { field: 'category', header: 'Gasto' },
  { field: 'who', header: 'Quién', hideMd: true },
  { field: 'when', header: 'Cuándo' },
  { field: 'methods', header: 'Con qué pagó', hideMd: true },
  { field: 'amount', header: 'Valor' },
  { field: 'state', header: 'Estado' },
]
