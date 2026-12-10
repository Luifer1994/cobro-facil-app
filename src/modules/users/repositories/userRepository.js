import { dataOf, http } from '@/lib/http'

const prefix = 'users'

/** @param {{ page: number, limit: number, search?: string, role_id?: number, active?: 0|1 }} params */
export const getAllUsers = (params) => dataOf(http.get(`${prefix}/get-all`, { params }))

export const getUserById = (id) => dataOf(http.get(`${prefix}/show/${id}`))

export const createUser = (data) => http.post(`${prefix}/create`, data)

export const updateUser = ({ id, ...data }) => http.put(`${prefix}/update/${id}`, data)
