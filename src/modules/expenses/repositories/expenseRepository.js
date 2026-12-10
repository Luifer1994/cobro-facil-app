import { http } from '@/lib/http'

// Lo que necesita conexión: anular un gasto y administrar las categorías. Registrar va por la bandeja (commands/).
const prefix = 'expenses'

export const voidExpense = ({ id, reason }) => http.post(`${prefix}/void/${id}`, { reason })

/** @param {{ name: string, icon: string, daily_cap: ?number, requires_photo: boolean, is_active?: boolean }} data */
export const createExpenseCategory = (data) => http.post('expense-categories/create', data)

export const updateExpenseCategory = ({ id, ...data }) => http.post(`expense-categories/update/${id}`, data)
