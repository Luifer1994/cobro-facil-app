import { dataOf, http } from '@/lib/http'

/** Panel del negocio: cada bloque llega según los permisos del usuario. `params.route_id` lo limita a una ruta. */
export const getBusinessDashboard = (params = {}) => dataOf(http.get('dashboard/business', { params }))

/** Las casas de los clientes de hoy y cómo van (pagó · no pagó · pendiente), para el mapa "En vivo". */
export const getDayStops = (params = {}) => dataOf(http.get('dashboard/day-stops', { params }))
