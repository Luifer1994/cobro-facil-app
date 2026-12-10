import { dataOf, http, toFormData } from '@/lib/http'

const prefix = 'payment-methods'

/** @param {{ active?: 0|1 }} params */
export const getAllPaymentMethods = (params) => dataOf(http.get(`${prefix}/get-all`, { params }))

// El QR vive en la carpeta privada del negocio: llega como imagen con el token, no como URL pública.
export const getPaymentMethodQr = async (id) => (await http.get(`${prefix}/qr/${id}`, { responseType: 'blob', rawResponse: true })).data

export const createPaymentMethod = (data) => http.post(`${prefix}/create`, toFormData(data))

// Por POST y multipart: puede llevar la imagen del QR.
export const updatePaymentMethod = ({ id, ...data }) => http.post(`${prefix}/update/${id}`, toFormData(data))
