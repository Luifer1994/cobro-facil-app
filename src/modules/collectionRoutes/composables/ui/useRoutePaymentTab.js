import { computed, watch } from 'vue'
import { useListFilters, useListState } from '@/composables/data'
import { useGetRoutePayments } from '@/modules/collectionRoutes/composables/queries'
import { ROUTE_PAYMENT_COLUMNS } from '@/modules/collectionRoutes/constants'
import { PAYMENT_STATUS_FILTERS } from '@/modules/payments/constants'
import { distance, money, time } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'

const whenLabel = (iso) => `${new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })} · ${time(iso)}`

/**
 * Pestaña "Cobros" del detalle de una ruta: los pagos del periodo elegido arriba (sin periodo, todos), con búsqueda por
 * cliente y estado. Cada fila abre su recibo. `props`: { routeId, period: { from, to } | null }.
 */
export const useRoutePaymentTab = (props, emit) => {
  const { filters, search, filtered, clearFilters } = useListFilters({ status: 'all' })
  const range = computed(() => (props.period ? { from: props.period.from, to: props.period.to } : { all: 1 }))
  // Cambiar el periodo de arriba vuelve a la página 1, como un filtro.
  watch(range, () => { filters.page = 1 })
  const { page, isLoading, isFetching } = useGetRoutePayments(() => ({ ...filters, ...range.value, routeId: props.routeId }))
  const state = useListState(filters, page)
  watch(state.total, (total) => emit('total', total), { immediate: true })
  const canOpen = validatePermissions('payments-list') || validatePermissions('payments-create')

  return {
    ...state,
    filters,
    search,
    filtered,
    clearFilters,
    isLoading,
    isFetching,
    columns: ROUTE_PAYMENT_COLUMNS,
    statusOptions: PAYMENT_STATUS_FILTERS,
    setStatus: (value) => { filters.status = value },
    rows: computed(() => (page.value?.items ?? []).map((payment) => ({
      ...payment,
      amountLabel: money(payment.amount),
      methodLabel: payment.method?.name ?? '—',
      whenLabel: whenLabel(payment.recorded_at),
      detail: [
        payment.loan?.code,
        payment.allocations?.length ? `cuota ${payment.allocations.map((part) => `#${part.number}`).join(', ')}` : null,
        payment.collected_by,
      ].filter(Boolean).join(' · '),
      place: [
        payment.evidence_url || payment.has_evidence ? 'Con foto' : 'Sin foto',
        payment.distance_meters !== null && payment.distance_meters !== undefined ? `a ${distance(payment.distance_meters)} de la casa` : null,
      ].filter(Boolean).join(' · '),
      far: (payment.distance_meters ?? 0) > 300,
      statusLabel: payment.status === 'voided' ? 'Anulado' : 'Válido',
      statusTone: payment.status === 'voided' ? 'danger' : 'success',
      showTo: canOpen ? { name: 'payments-receipt', params: { id: payment.id } } : null,
    }))),
    summaryLabel: computed(() => (state.total.value === 1 ? '1 cobro' : `${state.total.value} cobros`)),
    empty: computed(() => (filtered.value
      ? { title: 'Sin resultados', text: 'Ningún cobro coincide con la búsqueda o el estado.' }
      : { title: 'Sin cobros en este periodo', text: 'Cambia el periodo de arriba o mira "Todo".' })),
  }
}
