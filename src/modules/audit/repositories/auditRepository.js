import { dataOf, http } from '@/lib/http'

// La bitácora: solo lectura y solo con señal. En un negocio, la del negocio; en la plataforma, la de la plataforma.
const prefix = 'audit'

/** @param {{ page, limit, search?, category?, user_id?, route_id?, from?, to?, via?, subject_type?, subject_id? }} params */
export const getAllAuditLogs = (params) => dataOf(http.get(`${prefix}/get-all`, { params }))

/** Cuántos hay por categoría (con los demás filtros), cuántos hoy y quiénes aparecen. */
export const getAuditSummary = (params) => dataOf(http.get(`${prefix}/summary`, { params }))
