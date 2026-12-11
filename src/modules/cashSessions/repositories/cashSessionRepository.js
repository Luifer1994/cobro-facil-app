import { dataOf, http } from '@/lib/http'

// Liquidación: necesita conexión (decide sobre plata con lo último del servidor).
const prefix = 'cash-sessions'

/** Tablero del día: cada cobrador de las rutas con su caja (abierta en vivo, liquidadas o sin caja). */
export const getCashBoard = (params = {}) => dataOf(http.get(`${prefix}/board`, { params }))

export const getCashSessions = (params) => dataOf(http.get(`${prefix}/get-all`, { params }))

export const getCashSession = (id) => dataOf(http.get(`${prefix}/show/${id}`))

/** @param {{ user_id: string, base_amount: number, note?: string }} data (la caja es de la persona, sirve en todas sus rutas) */
export const openCashSession = (data) => http.post(`${prefix}/open`, data)

export const topUpCashSession = ({ id, ...data }) => http.post(`${prefix}/top-up/${id}`, data)

export const closeCashSession = ({ id, ...data }) => http.post(`${prefix}/close/${id}`, data)
