import { statusFilterOptions } from '@/lib/query'

export const PAYMENT_METHOD_COLUMNS = [
  { field: 'name', header: 'Medio' },
  { field: 'qrLabel', header: 'QR' },
  { field: 'proofLabel', header: 'Al cobrar' },
  { field: 'status', header: 'Estado' },
  { field: 'actions', header: '', align: 'right' },
]

export const PAYMENT_METHOD_STATUS_OPTIONS = statusFilterOptions('Activos', 'Inactivos')

export const PAYMENT_METHOD_STATUS = {
  active: { label: 'Activo', tone: 'success' },
  inactive: { label: 'Inactivo', tone: 'neutral' },
}
