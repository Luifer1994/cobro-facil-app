import { computed } from 'vue'
import { useListFilters, useListState } from '@/composables/data'
import { useGetAllPayments, useGetPaymentSummary } from '@/modules/payments/composables/queries'
import { PAYMENT_COLUMNS, PAYMENT_STATUS_FILTERS } from '@/modules/payments/constants'
import { distance, money, moneyShort, time } from '@/lib/format'
import { dateKey, parseDate } from '@/lib/loan'

/** Pagos de la ruta en un día: cifras por medio de pago, chips de estado y medio, y búsqueda por cliente. */
export const usePaymentList = () => {
  const { filters, search, filtered, clearFilters } = useListFilters({ date: dateKey(new Date()), status: 'all', payment_method_id: null })
  const { page, isLoading, isFetching } = useGetAllPayments(filters)
  const { summary } = useGetPaymentSummary(() => filters.date)
  const state = useListState(filters, page)

  const rows = computed(() => (page.value?.items ?? []).map((payment) => ({
    ...payment,
    amountLabel: money(payment.amount),
    methodLabel: payment.method?.name ?? '—',
    timeLabel: time(payment.recorded_at),
    detail: [
      payment.loan?.code,
      payment.allocations?.length ? `cuota ${payment.allocations.map((part) => `#${part.number}`).join(', ')}` : null,
      payment.collected_by,
    ].filter(Boolean).join(' · '),
    place: [
      payment.evidence_url || payment.has_evidence ? 'Con foto' : 'Sin foto',
      payment.distance_meters !== null ? `a ${distance(payment.distance_meters)} de la casa` : null,
    ].filter(Boolean).join(' · '),
    far: (payment.distance_meters ?? 0) > 300,
    statusLabel: payment._sync === 'pending' ? 'Sin subir' : payment._sync === 'review' ? 'Para revisar' : payment.status === 'voided' ? 'Anulado' : 'Válido',
    statusTone: payment._sync === 'pending' ? 'warning' : payment._sync === 'review' || payment.status === 'voided' ? 'danger' : 'success',
    showTo: { name: 'payments-receipt', params: { id: payment.id } },
  })))

  return {
    ...state,
    filters,
    search,
    filtered,
    clearFilters,
    isLoading,
    isFetching,
    rows,
    columns: PAYMENT_COLUMNS,
    statusOptions: PAYMENT_STATUS_FILTERS,
    setStatus: (value) => { filters.status = value },
    methodOptions: computed(() => (summary.value?.methods ?? []).map((method) => ({ label: method.name, value: method.id }))),
    setMethod: (value) => { filters.payment_method_id = filters.payment_method_id === value ? null : value },
    maxDate: new Date(),
    date: computed({
      get: () => parseDate(filters.date),
      set: (value) => { if (value) filters.date = dateKey(value) },
    }),
    kpis: computed(() => {
      const value = summary.value
      if (!value) return []
      return [
        { label: 'Cobrado', value: moneyShort(value.total), note: `${value.count} pagos` },
        ...value.methods.slice(0, 3).map((method) => ({
          label: method.name,
          value: moneyShort(method.amount),
          note: `${method.count} ${method.count === 1 ? 'pago' : 'pagos'}${method.is_system ? '' : ` · ${method.with_evidence} con foto`}`,
        })),
      ]
    }),
    eyebrow: computed(() => {
      const value = summary.value
      if (!value) return 'Cobro'
      return `${value.count} pagos${value.voided ? ` · ${value.voided} anulados` : ''}`
    }),
    summaryLabel: computed(() => (state.total.value === 1 ? '1 pago' : `${state.total.value} pagos`)),
    empty: computed(() => (filtered.value
      ? { title: 'Sin resultados', text: 'Ningún pago coincide con la búsqueda o el filtro.' }
      : { title: 'Sin pagos este día', text: 'Los pagos aparecen aquí apenas el cobrador los registra.' })),
  }
}
