/** Opciones de un filtro de estado: "Todos" es null; el API recibe 1 o 0 en `active`. */
export const statusFilterOptions = (activeLabel, inactiveLabel) => [
  { label: 'Todos los estados', value: null },
  { label: activeLabel, value: 1 },
  { label: inactiveLabel, value: 0 },
]

/** Opciones de un filtro a partir de registros: "Todos…" primero, luego `{ label, value }`. */
export const withAllOption = (allLabel, options = []) => [{ label: allLabel, value: null }, ...options]
