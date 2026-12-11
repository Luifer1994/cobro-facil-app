import { computed, ref } from 'vue'
import { useListFilters, useListState } from '@/composables/data'
import { useGetAllExpenses, useGetExpenseCategories, useGetExpenseSummary } from '@/modules/expenses/composables/queries'
import { useVoidExpense } from '@/modules/expenses/composables/mutations'
import { useExpenseCategoryForm } from '@/modules/expenses/composables/forms'
import { EXPENSE_COLUMNS, EXPENSE_STATUS_FILTERS, expenseIcon } from '@/modules/expenses/constants'
import { useGetCashBoard } from '@/modules/cashSessions/composables'
import { useBusinessDay } from '@/sync/composables'
import { syncBadge } from '@/sync/projection'
import { PAST_PRESETS, rangeLabel } from '@/lib/dates'
import { money, time } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'

// "Efectivo $2.000 + Nequi $4.000" (con qué se pagó).
const methodsLabel = (expense) => {
  const parts = expense.payments ?? []
  if (!parts.length) return 'Efectivo'
  return parts.length === 1 ? parts[0].method : parts.map((part) => `${part.method} ${money(part.amount)}`).join(' + ')
}
const whenLabel = (iso) => {
  const date = new Date(iso)
  return `${date.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })} · ${time(iso)}`
}

/**
 * Gastos de la ruta (docs/design-system: gastos), como el listado de Créditos: arriba el total y cuánto va en cada
 * categoría (con su tope si se mira un día), y la lista con filtros: fecha (sin fecha, todos; o Hoy, Esta semana, Este
 * mes… o un rango), categoría, persona y estado. Con señal del API; sin señal, del celular. Anular con motivo y
 * administrar categorías.
 */
export const useExpenseList = () => {
  const today = useBusinessDay()
  const { filters, filtered, clearFilters } = useListFilters({ from: null, to: null, expense_category_id: null, spent_by: null, status: 'valid' })
  const preset = ref(null)
  const period = computed(() => (filters.from ? { from: filters.from, to: filters.to, preset: preset.value } : null))
  const { page, isLoading, isFetching, offline } = useGetAllExpenses(filters)
  const state = useListState(filters, page)
  const { summary } = useGetExpenseSummary(period)
  const { categories } = useGetExpenseCategories()
  const { voidExpense, isPending: voiding, errors: voidErrors } = useVoidExpense()
  const categoryForm = useExpenseCategoryForm()
  // Las personas: quien liquida las ve en el tablero de cajas; los demás solo ven lo suyo y lo de su ruta.
  const seesPeople = validatePermissions('cash-settle')
  const { board } = seesPeople ? useGetCashBoard(() => '') : { board: ref(null) }

  const voidTarget = ref(null)
  const voidReason = ref('')
  const canVoid = validatePermissions('expenses-void')
  const periodName = computed(() => (period.value ? rangeLabel(period.value) : 'En total'))
  const oneDay = computed(() => !!period.value && period.value.from === period.value.to)

  return {
    ...state,
    filters,
    filtered,
    clearFilters: () => { clearFilters(); preset.value = null },
    loading: isLoading,
    isFetching,
    offline,
    today,
    presets: PAST_PRESETS,
    period: computed({
      get: () => period.value,
      set: (value) => {
        preset.value = value?.preset ?? null
        filters.from = value?.from ?? null
        filters.to = value?.to ?? null
      },
    }),
    categoryOptions: computed(() => [{ label: 'Todas las categorías', value: null }, ...categories.value.map((category) => ({ label: category.name, value: category.id }))]),
    peopleOptions: computed(() => (board.value?.rows?.length ? [{ label: 'Todas las personas', value: null }, ...board.value.rows.map((row) => ({ label: row.name, value: row.user_id }))] : [])),
    statusOptions: EXPENSE_STATUS_FILTERS,
    columns: EXPENSE_COLUMNS,
    eyebrow: computed(() => `${periodName.value} · ${money(summary.value?.total ?? 0)}`),
    total: computed(() => money(summary.value?.total ?? 0)),
    totalNote: computed(() => {
      const count = summary.value?.count ?? 0
      return `${count} ${count === 1 ? 'gasto' : 'gastos'} · ${periodName.value.toLowerCase()}`
    }),
    // Por categoría (las que tienen gastos o tope). El tope es diario: solo se compara si se mira un día.
    byCategory: computed(() => (summary.value?.categories ?? [])
      .filter((row) => row.count > 0 || (oneDay.value && row.daily_cap != null))
      .map((row) => ({
        id: row.id,
        label: row.name,
        value: row.amount,
        goal: oneDay.value && row.daily_cap != null ? row.daily_cap : undefined,
        note: oneDay.value && row.daily_cap != null ? `quedan ${money(row.left ?? 0)} del tope` : `${row.count} ${row.count === 1 ? 'gasto' : 'gastos'}`,
      }))
      .sort((a, b) => b.value - a.value)),
    rows: computed(() => (page.value?.items ?? []).map((expense) => ({
      id: expense.id,
      title: expense.category?.name ?? 'Gasto',
      ...expenseIcon(expense.category?.icon),
      who: expense.spent_by ?? '',
      when: whenLabel(expense.recorded_at),
      methods: methodsLabel(expense),
      note: expense.note ?? '',
      subtitle: [expense.spent_by, whenLabel(expense.recorded_at), methodsLabel(expense), expense.note].filter(Boolean).join(' · '),
      amount: money(expense.amount),
      voided: expense.status === 'voided',
      badge: syncBadge(expense) ?? (expense.status === 'voided' ? { label: 'Anulado', tone: 'danger' } : { label: expense.evidence_url || expense.has_evidence ? 'Con soporte' : 'Sin soporte', tone: 'neutral' }),
      canVoid: canVoid && expense.status === 'valid' && !expense._sync,
    }))),
    summaryLabel: computed(() => (state.total.value === 1 ? '1 gasto' : `${state.total.value} gastos`)),
    empty: computed(() => (filtered.value
      ? { title: 'Sin gastos con estos filtros', text: 'Cambia la fecha, la categoría o la persona.' }
      : { title: 'Aún no hay gastos', text: 'Registra gasolina, comida y otros gastos de la ruta.' })),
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
