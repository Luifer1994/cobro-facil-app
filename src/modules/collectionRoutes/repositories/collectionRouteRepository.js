import { dataOf, http } from '@/lib/http'

// En el API las rutas de cobro viven en /routes.
const prefix = 'routes'

/** @param {{ page: number, limit: number, search?: string, active?: 0|1 }} params */
export const getAllCollectionRoutes = (params) => dataOf(http.get(`${prefix}/get-all`, { params }))

export const getCollectionRouteById = (id) => dataOf(http.get(`${prefix}/show/${id}`))

export const createCollectionRoute = (data) => http.post(`${prefix}/create`, data)

export const updateCollectionRoute = ({ id, ...data }) => http.put(`${prefix}/update/${id}`, data)

/** Recorrido de un cobrador en un día (por defecto hoy): [{ latitude, longitude, accuracy, recorded_at }]. */
export const getCollectorTrail = (userId, params = {}) => dataOf(http.get(`sync/trail/${userId}`, { params, withTenant: true }))
