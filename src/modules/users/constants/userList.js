import { statusFilterOptions } from '@/lib/query'

export const USER_COLUMNS = [
  { field: 'name', header: 'Usuario' },
  { field: 'roleName', header: 'Rol' },
  { field: 'status', header: 'Estado' },
  { field: 'actions', header: '', align: 'right' },
]

export const USER_STATUS_OPTIONS = statusFilterOptions('Activos', 'Inactivos')

export const USER_STATUS = {
  active: { label: 'Activo', tone: 'success' },
  inactive: { label: 'Inactivo', tone: 'neutral' },
}

/** Para elegir cobradores de una ruta: el API tope 50 por página. */
export const USER_OPTIONS_LIMIT = 50
