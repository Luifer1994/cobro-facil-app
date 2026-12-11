import { computed, watch } from 'vue'
import { useListFilters, useListState } from '@/composables/data'
import { useGetRouteLoans } from '@/modules/collectionRoutes/composables/queries'
import { LOAN_COLUMNS, LOAN_FILTERS, LOAN_FREQUENCY_FILTERS, LOAN_FREQUENCY_PLURAL } from '@/modules/loans/constants'
import { documentNumber, money } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'

/**
 * Pestaña "Créditos" del detalle de una ruta: la cartera de ESA ruta ahora (no depende del periodo), con los chips de
 * estado, búsqueda y frecuencia como en Créditos. Por páginas en escritorio y con scroll infinito en celular.
 * `props.routeId` es la ruta; avisa el total con `emit('total', n)` para el contador de la pestaña.
 */
export const useRouteLoanTab = (props, emit) => {
  const { filters, search, filtered, clearFilters } = useListFilters({ filter: 'active', frequency: null })
  const { page, isLoading, isFetching } = useGetRouteLoans(() => ({ ...filters, routeId: props.routeId }))
  const state = useListState(filters, page)
  watch(state.total, (total) => emit('total', total), { immediate: true })
  const canShow = validatePermissions('loans-show')

  return {
    ...state,
    filters,
    search,
    filtered,
    clearFilters,
    isLoading,
    isFetching,
    columns: LOAN_COLUMNS,
    stateOptions: LOAN_FILTERS,
    frequencyOptions: LOAN_FREQUENCY_FILTERS,
    setState: (value) => { filters.filter = value },
    rows: computed(() => (page.value?.items ?? []).map((loan) => {
      const plural = (LOAN_FREQUENCY_PLURAL[loan.frequency] ?? '').replace('{n}', loan.every_days ?? 2)
      return {
        ...loan,
        balanceLabel: money(loan.balance),
        progress: loan.total ? Math.round((loan.paid / loan.total) * 100) : 0,
        progressLabel: `${loan.paid_installments} de ${loan.installments_count} cuotas`,
        detail: `${loan.code} · CC ${documentNumber(loan.client?.document_number, 'CC')}`,
        terms: `${loan.installments_count} cuotas ${plural} de ${money(loan.installment_amount)}`,
        showTo: canShow ? { name: 'loans-show', params: { id: loan.id } } : null,
      }
    })),
    summaryLabel: computed(() => (state.total.value === 1 ? '1 crédito' : `${state.total.value} créditos`)),
    empty: computed(() => (filtered.value
      ? { title: 'Sin resultados', text: 'Ningún crédito de esta ruta coincide con la búsqueda y los filtros.' }
      : { title: 'Esta ruta no tiene créditos activos', text: 'Cuando se preste en esta ruta, aquí verás cada crédito y cómo va.' })),
  }
}
