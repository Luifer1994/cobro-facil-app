import { computed, ref } from 'vue'
import { useGetExpenseCategories, useGetExpenses } from '@/modules/expenses/composables/queries'
import { useVoidExpense } from '@/modules/expenses/composables/mutations'
import { useExpenseCategoryForm } from '@/modules/expenses/composables/forms'
import { EXPENSE_RANGES, expenseIcon } from '@/modules/expenses/constants'
import { useBusinessDay } from '@/sync/composables'
import { syncBadge } from '@/sync/projection'
import { addDays, dateKey, parseDate } from '@/lib/loan'
import { money, time } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'

// "Efectivo $2.000 + Nequi $4.000" si no fue todo en efectivo (lo pagado en efectivo es lo que sale de la caja).
const methodsLabel = (expense) => {
  const parts = expense.payments ?? []
  if (!parts.some((part) => !part.is_system)) return ''
  return parts.length === 1 ? parts[0].method : parts.map((part) => `${part.method} ${money(part.amount)}`).join(' + ')
}

const startOf = (range, today) => {
  const day = parseDate(today)
  if (range === 'week') return dateKey(addDays(day, -((day.getDay() + 6) % 7)))
  if (range === 'month') return dateKey(new Date(day.getFullYear(), day.getMonth(), 1))
  return today
}

/**
 * Gastos de la ruta (docs/design-system: gastos): lo gastado hoy por categoría con su tope, la lista de hoy, la semana o
 * el mes (desde el celular, también sin señal; cada uno dice si aún no sube), anular con motivo y administrar categorías.
 */
export const useExpenseList = () => {
  const today = useBusinessDay()
  const range = ref('day')
  const period = computed(() => ({ from: startOf(range.value, today.value), to: today.value }))
  const { expenses, summary, isLoading } = useGetExpenses(period)
  const { categories } = useGetExpenseCategories()
  const { voidExpense, isPending: voiding, errors: voidErrors } = useVoidExpense()
  const categoryForm = useExpenseCategoryForm()

  const voidTarget = ref(null)
  const voidReason = ref('')
  const canVoid = validatePermissions('expenses-void')

  return {
    loading: isLoading,
    ranges: EXPENSE_RANGES,
    range,
    eyebrow: computed(() => `${EXPENSE_RANGES.find((item) => item.value === range.value).label} · ${money(summary.value?.total ?? 0)}`),
    kpis: computed(() => (summary.value?.categories ?? [])
      .filter((row) => row.count > 0 || row.daily_cap != null)
      .map((row) => ({
        id: row.id,
        label: row.name,
        value: money(row.amount),
        icon: expenseIcon(row.icon).icon,
        note: row.daily_cap != null ? `Tope diario ${money(row.daily_cap)}${row.left !== null ? ` · quedan ${money(row.left)}` : ''}` : `${row.count} ${row.count === 1 ? 'gasto' : 'gastos'}`,
      }))),
    rows: computed(() => expenses.value.map((expense) => ({
      id: expense.id,
      title: expense.category?.name ?? 'Gasto',
      ...expenseIcon(expense.category?.icon),
      subtitle: [expense.spent_by, range.value === 'day' ? time(expense.recorded_at) : new Date(expense.recorded_at).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }), methodsLabel(expense), expense.note].filter(Boolean).join(' · '),
      amount: money(expense.amount),
      voided: expense.status === 'voided',
      evidence: expense.evidence_url || expense.has_evidence ? 'Soporte' : 'Sin soporte',
      sync: syncBadge(expense),
      canVoid: canVoid && expense.status === 'valid' && !expense._sync,
    }))),
    emptyText: computed(() => (range.value === 'day' ? 'Registra gasolina, comida y otros gastos de la ruta.' : 'No hay gastos en este periodo.')),
    createTo: validatePermissions('expenses-create') ? { name: 'expenses-create' } : null,
    canManage: validatePermissions('expense-categories-manage'),
    categoriesOpen: ref(false),
    categoryRows: computed(() => categories.value.map((category) => ({
      ...category,
      ...expenseIcon(category.icon),
      detail: [category.daily_cap != null ? `Tope ${money(category.daily_cap)} al día` : 'Sin tope', category.requires_photo && 'pide foto del recibo'].filter(Boolean).join(' · '),
    }))),
    ...categoryForm,
    voidTarget,
    voidReason,
    voiding,
    voidError: computed(() => (voidErrors.value?.reason ? [].concat(voidErrors.value.reason)[0] : '')),
    openVoid: (row) => { voidTarget.value = row },
    closeVoid: () => { voidTarget.value = null },
    submitVoid: () => voidExpense({ id: voidTarget.value.id, reason: voidReason.value }, { onSuccess: () => { voidTarget.value = null; voidReason.value = '' } }),
  }
}
