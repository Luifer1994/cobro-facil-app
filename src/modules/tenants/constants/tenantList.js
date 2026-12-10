import { statusFilterOptions } from '@/lib/query'

export const TENANT_COLUMNS = [
  { field: 'name', header: 'Negocio' },
  { field: 'usersLabel', header: 'Usuarios' },
  { field: 'createdLabel', header: 'Registrado', hideMd: true },
  { field: 'status', header: 'Estado' },
  { field: 'actions', header: '', align: 'right' },
]

export const TENANT_STATUS_OPTIONS = statusFilterOptions('Activos', 'Suspendidos')

export const TENANT_STATUS = {
  active: { label: 'Activo', tone: 'success' },
  suspended: { label: 'Suspendido', tone: 'neutral' },
}
