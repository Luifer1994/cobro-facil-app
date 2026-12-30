import { statusFilterOptions } from '@/lib/query'

export const TENANT_COLUMNS = [
  { field: 'name', header: 'Negocio' },
  { field: 'contact', header: 'Contacto' },
  { field: 'countryLabel', header: 'País', hideMd: true },
  { field: 'usersLabel', header: 'Usuarios', hideMd: true },
  { field: 'createdLabel', header: 'Registrado', hideMd: true },
  { field: 'status', header: 'Estado' },
]

export const TENANT_STATUS_OPTIONS = statusFilterOptions('Activos', 'Suspendidos')

export const TENANT_STATUS = {
  active: { label: 'Activo', tone: 'success' },
  suspended: { label: 'Suspendido', tone: 'neutral' },
}
