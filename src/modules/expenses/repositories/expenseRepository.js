import { dataOf, http } from '@/lib/http'

// Lo que necesita conexión: anular un gasto y administrar las categorías. Registrar va por la bandeja (commands/).
const prefix = 'expenses'

/** Gastos de la ruta por páginas: { from, to (sin ellos, todos), expense_category_id, status, spent_by, page, limit }. */
export const getAllExpenses = (params) => dataOf(http.get(`${prefix}/get-all`, { params }))

/** Total y por categoría: { from, to } o { all: 1 }. */
export const getExpenseSummary = (params) => dataOf(http.get(`${prefix}/summary`, { params }))

export const voidExpense = ({ id, reason }) => http.post(`${prefix}/void/${id}`, { reason })

/** @param {{ name: string, icon: string, daily_cap: ?number, requires_photo: boolean, is_active?: boolean }} data */
export const createExpenseCategory = (data) => http.post('expense-categories/create', data)

export const updateExpenseCategory = ({ id, ...data }) => http.post(`expense-categories/update/${id}`, data)
