import { dataOf, http } from '@/lib/http'
export const getAllUsers = (params) => dataOf(http.get('users/get-all', { params }))
export const getUserById = (id) => dataOf(http.get(`users/show/${id}`))
export const createUser = (data) => http.post('users/create', data)
export const updateUser = (id, data) => http.put(`users/update/${id}`, data)
