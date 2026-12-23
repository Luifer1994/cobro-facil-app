import { dataOf, http, toFormData } from '@/lib/http'

const prefix = 'clients'

/** @param {{ page: number, limit: number, search?: string, blocked?: 0|1 }} params */
export const getAllClients = (params) => dataOf(http.get(`${prefix}/get-all`, { params }))

export const getClientById = (id) => dataOf(http.get(`${prefix}/show/${id}`))

/** 404 si no hay un cliente con esa cédula. Espera poco: con señal mala se sigue con lo del celular. */
export const getClientByDocument = (documentNumber) => dataOf(http.get(`${prefix}/find-by-document/${documentNumber}`, { timeout: 8_000 }))

export const createClient = (data) => http.post(`${prefix}/create`, toFormData(data))

// Por POST y multipart: puede llevar fotos.
export const updateClient = ({ id, ...data }) => http.post(`${prefix}/update/${id}`, toFormData(data))

/** Marca la casa con la ubicación del celular; solo si el cliente aún no tiene pin. */
export const saveClientLocation = ({ id, ...location }) => http.post(`${prefix}/location/${id}`, location)

/** Cómo paga (todas sus rutas): puntaje A–D, % a tiempo, atrasos, créditos y el calendario de las últimas 5 semanas. */
export const getClientPayHistory = (id) => dataOf(http.get(`${prefix}/pay-history/${id}`))
