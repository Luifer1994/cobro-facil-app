import { computed, watch } from 'vue'
import { useListFilters, useListState } from '@/composables/data'
import { useGetRouteExpenses } from '@/modules/collectionRoutes/composables/queries'
import { useGetExpenseCategories } from '@/modules/expenses/composables'
import { EXPENSE_COLUMNS, EXPENSE_STATUS_FILTERS, expenseIcon } from '@/modules/expenses/constants'
import { money, time } from '@/lib/format'

const methodsLabel = (expense) => {
  const parts = expense.payments ?? []
  if (!parts.length) return 'Efectivo'
  return parts.length === 1 ? parts[0].method : parts.map((part) => `${part.method} ${money(part.amount)}`).join(' + ')
}
const whenLabel = (iso) => `${new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })} · ${time(iso)}`

/**
 * Pestaña "Gastos" del detalle de una ruta: lo gastado en el periodo elegido arriba (sin periodo, todo), por categoría y
 * estado. `props`: { routeId, period: { from, to } | null }.
 */
export const useRouteExpenseTab = (props, emit) => {
  const { filters, filtered, clearFilters } = useListFilters({ expense_category_id: null, status: 'valid' })
  const range = computed(() => (props.period ? { from: props.period.from, to: props.period.to } : {}))
  watch(range, () => { filters.page = 1 })
  const { page, isLoading, isFetching } = useGetRouteExpenses(() => ({ ...filters, ...range.value, routeId: props.routeId }))
  const state = useListState(filters, page)
  watch(state.total, (total) => emit('total', total), { immediate: true })
  const { categories } = useGetExpenseCategories()

  return {
    ...state,
    filters,
    filtered,
    clearFilters,
    isLoading,
    isFetching,
    columns: EXPENSE_COLUMNS,
    statusOptions: EXPENSE_STATUS_FILTERS,
    categoryOptions: computed(() => [{ label: 'Todas las categorías', value: null }, ...categories.value.map((category) => ({ label: category.name, value: category.id }))]),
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
      badge: expense.status === 'voided' ? { label: 'Anulado', tone: 'danger' } : { label: expense.evidence_url || expense.has_evidence ? 'Con soporte' : 'Sin soporte', tone: 'neutral' },
      evidenceUrl: expense.evidence_url ?? null,
    }))),
    summaryLabel: computed(() => (state.total.value === 1 ? '1 gasto' : `${state.total.value} gastos`)),
    empty: computed(() => (filtered.value
      ? { title: 'Sin gastos con estos filtros', text: 'Cambia la categoría o el estado.' }
      : { title: 'Sin gastos en este periodo', text: 'Los gastos de la ruta (gasolina, comida…) aparecen aquí.' })),
  }
}
