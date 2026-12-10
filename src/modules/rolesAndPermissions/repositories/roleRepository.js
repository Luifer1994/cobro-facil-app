import { dataOf, http } from '@/lib/http'

const prefix = 'roles'

/** @param {{ page: number, limit: number, search?: string }} params */
export const getAllRoles = (params) => dataOf(http.get(`${prefix}/get-all`, { params }))

export const getRoleById = (id) => dataOf(http.get(`${prefix}/show/${id}`))

/** Catálogo de permisos agrupado por módulo: [{ group, label, permissions: [{ id, name, label }] }]. */
export const getPermissionGroups = () => dataOf(http.get('permissions/get-all'))

export const createRole = (data) => http.post(`${prefix}/create`, data)

export const updateRole = ({ id, ...data }) => http.put(`${prefix}/update/${id}`, data)
