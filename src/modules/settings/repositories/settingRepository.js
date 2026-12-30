import { dataOf, http } from '@/lib/http'

const prefix = 'settings'

export const getSettings = () => dataOf(http.get(`${prefix}/show`))

export const updateSettings = (data) => http.put(`${prefix}/update`, data)

/** Festivos oficiales del año en el país del negocio: [{ date: 'YYYY-MM-DD', name }]. */
export const getHolidays = (year) => dataOf(http.get(`holidays/${year}`))
