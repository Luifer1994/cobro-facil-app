import { dataOf, http } from '@/lib/http'

// Siempre central (`tenants/` está en CENTRAL_PREFIXES): solo el dueño de la plataforma.
const prefix = 'tenants'

/** @param {{ page: number, limit: number, search?: string, active?: 0|1 }} params */
export const getAllTenants = (params) => dataOf(http.get(`${prefix}/get-all`, { params }))

export const getTenantById = (id) => dataOf(http.get(`${prefix}/show/${id}`))

/** Crea el negocio, su base de datos y su primer administrador. */
export const createTenant = (data) => http.post(`${prefix}/create`, data)

export const updateTenant = ({ id, ...data }) => http.put(`${prefix}/update/${id}`, data)
