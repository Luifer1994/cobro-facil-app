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
export const EXPENSE_RANGES = [
  { value: 'day', label: 'Hoy' },
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mes' },
]
