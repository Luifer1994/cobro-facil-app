import { dataOf, http } from '@/lib/http'
export const getAllTenants = (params) => dataOf(http.get('tenants/get-all', { params }))
export const getTenantById = (id) => dataOf(http.get(`tenants/show/${id}`))
export const createTenant = (data) => http.post('tenants/create', data)
export const updateTenant = (id, data) => http.put(`tenants/update/${id}`, data)
