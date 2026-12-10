import { dataOf, http, toFormData } from '@/lib/http'

const prefix = 'payment-methods'

/** @param {{ page: number, limit: number, search?: string, active?: 0|1 }} params */
export const getAllPaymentMethods = (params) => dataOf(http.get(`${prefix}/get-all`, { params }))

export const getPaymentMethodById = (id) => dataOf(http.get(`${prefix}/show/${id}`))

// El logo y el QR viven en la carpeta privada del negocio: llegan como imagen con el token, no como URL pública.
/** @param {'logo'|'qr'} image */
export const getPaymentMethodImage = async (id, image) => (await http.get(`${prefix}/image/${id}/${image}`, { responseType: 'blob', rawResponse: true })).data

export const createPaymentMethod = (data) => http.post(`${prefix}/create`, toFormData(data))

// Por POST y multipart: puede llevar el logo y el QR.
export const updatePaymentMethod = ({ id, ...data }) => http.post(`${prefix}/update/${id}`, toFormData(data))
