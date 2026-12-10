import { statusFilterOptions } from '@/lib/query'

// Mismas claves que CollectionRoute::COLORS; `dot` usa los tokens --route-*.
export const ROUTE_COLORS = [
  { value: 'emerald', label: 'Esmeralda', dot: 'bg-route-emerald' },
  { value: 'gold', label: 'Dorado', dot: 'bg-route-gold' },
  { value: 'blue', label: 'Azul', dot: 'bg-route-blue' },
  { value: 'red', label: 'Rojo', dot: 'bg-route-red' },
  { value: 'purple', label: 'Morado', dot: 'bg-route-purple' },
]

export const ROUTE_COLUMNS = [
  { field: 'name', header: 'Ruta' },
  { field: 'collectorsLabel', header: 'Cobradores' },
  { field: 'maxLoanLabel', header: 'Tope por crédito', hideMd: true },
  { field: 'maxPortfolioLabel', header: 'Tope en la calle' },
  { field: 'status', header: 'Estado' },
  { field: 'actions', header: '', align: 'right' },
]

export const ROUTE_STATUS_OPTIONS = statusFilterOptions('Activas', 'Inactivas')

export const ROUTE_STATUS = {
  active: { label: 'Activa', tone: 'success' },
  inactive: { label: 'Inactiva', tone: 'neutral' },
}

/** Las rutas de un negocio caben en una página (el API tope 50). */
export const ROUTE_OPTIONS_LIMIT = 50
