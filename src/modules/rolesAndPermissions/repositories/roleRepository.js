import { dataOf, http } from '@/lib/http'
export const getAllRoles = (params) => dataOf(http.get('roles/get-all', { params }))
export const getRoleById = (id) => dataOf(http.get(`roles/show/${id}`))
export const getPermissions = () => dataOf(http.get('permissions/get-all'))
export const createRole = (data) => http.post('roles/create', data)
export const updateRole = (id, data) => http.put(`roles/update/${id}`, data)
