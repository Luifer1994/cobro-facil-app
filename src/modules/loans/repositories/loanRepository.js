import { dataOf, http } from '@/lib/http'

// Todo es de la ruta activa (X-Route-ID) salvo los créditos de un cliente, que vienen de todas sus rutas.
const prefix = 'loans'

/** @param {{ page: number, limit: number, search?: string, filter?: string }} params */
export const getAllLoans = (params) => dataOf(http.get(`${prefix}/get-all`, { params }))

export const getLoanSummary = () => dataOf(http.get(`${prefix}/summary`))

/** Reglas del negocio, topes de la ruta y de quien presta, y medios para entregar. */
export const getLoanContext = () => dataOf(http.get(`${prefix}/context`))

export const getLoansByClient = (clientId) => dataOf(http.get(`${prefix}/by-client/${clientId}`))

export const getLoanById = (id) => dataOf(http.get(`${prefix}/show/${id}`))

export const createLoan = (data) => http.post(`${prefix}/create`, data)

export const renewLoan = ({ id, ...data }) => http.post(`${prefix}/renew/${id}`, data)

export const approveLoan = (id) => http.post(`${prefix}/approve/${id}`)

export const rejectLoan = ({ id, reason }) => http.post(`${prefix}/reject/${id}`, { reason })
