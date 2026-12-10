import { dataOf, http } from '@/lib/http'

const prefix = 'settings'

export const getSettings = () => dataOf(http.get(`${prefix}/show`))

export const updateSettings = (data) => http.put(`${prefix}/update`, data)
