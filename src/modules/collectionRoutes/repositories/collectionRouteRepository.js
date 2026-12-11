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

// El detalle de una ruta muestra lo de ESA ruta, no la activa: cada pedido lleva su X-Route-ID.
// `params.routeId` es la ruta; lo demás son los filtros del listado.
const ofRoute = ({ routeId, ...params }) => ({ params, headers: { 'X-Route-ID': routeId } })

/** Créditos de una ruta por páginas (mismos filtros que Créditos: filter, search, frequency…). */
export const getRouteLoans = (params) => dataOf(http.get('loans/get-all', ofRoute(params)))

/** Cobros de una ruta por páginas: un rango (`from`/`to`) o todo (`all`), estado y búsqueda. */
export const getRoutePayments = (params) => dataOf(http.get('payments/get-all', ofRoute(params)))

/** Gastos de una ruta por páginas: rango, categoría y estado. */
export const getRouteExpenses = (params) => dataOf(http.get('expenses/get-all', ofRoute(params)))
