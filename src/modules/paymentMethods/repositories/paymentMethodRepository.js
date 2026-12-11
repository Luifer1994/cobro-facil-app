import { dataOf, http, toFormData } from '@/lib/http'

const prefix = 'payment-methods'

/** @param {{ page: number, limit: number, search?: string, active?: 0|1 }} params */
export const getAllPaymentMethods = (params) => dataOf(http.get(`${prefix}/get-all`, { params }))

export const getPaymentMethodById = (id) => dataOf(http.get(`${prefix}/show/${id}`))

export const createPaymentMethod = (data) => http.post(`${prefix}/create`, toFormData(data))

// Por POST y multipart: puede llevar el logo y el QR.
export const updatePaymentMethod = ({ id, ...data }) => http.post(`${prefix}/update/${id}`, toFormData(data))

/** Sus propias cuentas (su Nequi, su banco): las registra el mismo usuario, con logo y QR (multipart). Sin `id` crea. */
export const saveOwnPaymentMethod = ({ id, ...data }) => http.post(id ? `${prefix}/mine/update/${id}` : `${prefix}/mine/create`, toFormData(data))
