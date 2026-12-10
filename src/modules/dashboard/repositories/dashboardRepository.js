import { dataOf, http } from '@/lib/http'

/** Panel del negocio: cada bloque llega según los permisos del usuario. `params.route_id` lo limita a una ruta. */
export const getBusinessDashboard = (params = {}) => dataOf(http.get('dashboard/business', { params }))
