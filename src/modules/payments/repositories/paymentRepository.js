import { dataOf, http, toFormData } from '@/lib/http'

// Los cobros son de la ruta activa (X-Route-ID).
const prefix = 'payments'

/** La ruta del día: pendientes (por cercanía si va la ubicación) y visitados. */
export const getPaymentDay = (params = {}) => dataOf(http.get(`${prefix}/day`, { params }))

/** Crédito con sus cuotas, pin de la casa, medios de pago, cómo se reparte el abono y motivos de "no pagó". */
export const getPaymentContext = (loanId) => dataOf(http.get(`${prefix}/context/${loanId}`))

/** @param {{ page: number, limit: number, search?: string, date?: string, status?: string, payment_method_id?: string }} params */
export const getAllPayments = (params) => dataOf(http.get(`${prefix}/get-all`, { params }))

export const getPaymentSummary = (params = {}) => dataOf(http.get(`${prefix}/summary`, { params }))

export const getPaymentById = (id) => dataOf(http.get(`${prefix}/show/${id}`))

export const getPaymentsByLoan = (loanId) => dataOf(http.get(`${prefix}/by-loan/${loanId}`))

/** Va como formulario por la foto de la evidencia. */
export const createPayment = (data) => http.post(`${prefix}/create`, toFormData(data))

export const createNoPay = (data) => http.post(`${prefix}/no-pay`, data)

export const voidPayment = ({ id, reason }) => http.post(`${prefix}/void/${id}`, { reason })
