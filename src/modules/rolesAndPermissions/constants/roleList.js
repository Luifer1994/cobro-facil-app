export const ROLE_COLUMNS = [
  { field: 'name', header: 'Rol' },
  { field: 'permissionsLabel', header: 'Permisos' },
  { field: 'actions', header: '', align: 'right' },
]

/** Los roles caben en una página: el API tope 50 por página. */
export const ROLE_OPTIONS_LIMIT = 50
