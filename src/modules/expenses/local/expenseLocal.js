import { openCommands } from '@/sync/outbox'
import { overlay, previewsFor } from '@/sync/projection'
import { dateKey } from '@/lib/loan'
import { localPage } from '@/lib/query'

/** Gastos y categorías desde la base del celular, con lo registrado sin señal encima. */

const dayOf = (iso) => (iso ? dateKey(new Date(iso)) : null)

/** Lo que cuenta para la caja y el tope: válido y no rechazado por el servidor. */
export const countsAsSpent = (expense) => expense.status === 'valid' && expense._sync !== 'review'

export async function readExpenseCategories(db, { onlyActive = false } = {}) {
  const rows = await db.expense_categories.toArray()
  return rows.filter((row) => !onlyActive || row.is_active).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0) || a.name.localeCompare(b.name))
}

export async function readAllExpenses(db) {
  const [base, commands] = await Promise.all([db.expenses.toArray(), openCommands(db)])
  return overlay(base, previewsFor(commands, 'expenses'))
}

/** Gastos entre dos días (Y-m-d, inclusivo; sin días, todos los del celular), los más nuevos primero. */
export async function readExpenses(db, { from = null, to = null } = {}) {
  return (await readAllExpenses(db))
    .filter((expense) => {
      const day = dayOf(expense.recorded_at)
      return (!from || day >= from) && (!to || day <= to)
    })
    .sort((a, b) => String(b.recorded_at).localeCompare(String(a.recorded_at)))
}

/** Lo gastado en una categoría ese día (para el tope). */
export async function spentInCategory(db, { categoryId, day }) {
  return (await readAllExpenses(db))
    .filter((expense) => expense.expense_category_id === categoryId && countsAsSpent(expense) && dayOf(expense.recorded_at) === day)
    .reduce((sum, expense) => sum + expense.amount, 0)
}

/** Total del rango y por categoría (con lo que queda del tope si el rango es un día). */
export async function readExpenseSummary(db, { from, to }) {
  const [categories, expenses] = await Promise.all([readExpenseCategories(db), readExpenses(db, { from, to })])
  const valid = expenses.filter(countsAsSpent)
  const oneDay = !!from && from === to
  const rows = categories.map((category) => {
    const own = valid.filter((expense) => expense.expense_category_id === category.id)
    const amount = own.reduce((sum, expense) => sum + expense.amount, 0)
    return { ...category, amount, count: own.length, left: oneDay && category.daily_cap != null ? Math.max(0, category.daily_cap - amount) : null }
  })
  return {
    total: valid.reduce((sum, expense) => sum + expense.amount, 0),
    count: valid.length,
    pending: expenses.filter((expense) => expense._sync === 'pending').length,
    categories: rows,
  }
}

/** Gastos por páginas como GET expenses/get-all (sin señal): rango, categoría, estado y persona. */
export async function readExpensePage(db, { from = null, to = null, expense_category_id: categoryId = null, status = 'all', spent_by: spentBy = null, page = 1, limit = 10 }) {
  const rows = (await readExpenses(db, { from, to: to ?? from }))
    .filter((expense) => !categoryId || expense.expense_category_id === categoryId)
    .filter((expense) => status === 'all' || expense.status === status)
    .filter((expense) => !spentBy || expense.spent_by_id === spentBy)
  return localPage(rows, { page, limit })
}
