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
