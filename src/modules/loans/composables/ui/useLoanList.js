import { computed, ref } from 'vue'
import { useListFilters, useListState } from '@/composables/data'
import { useGetAllLoans, useGetLoanSummary } from '@/modules/loans/composables/queries'
import { LOAN_COLUMNS, LOAN_DATE_FIELDS, LOAN_FILTERS, LOAN_FREQUENCY_FILTERS, LOAN_FREQUENCY_PLURAL, LOAN_ORIGIN_FILTERS } from '@/modules/loans/constants'
import { useBusinessDay } from '@/sync/composables'
import { money, moneyShort, personDocument } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'
import { FUTURE_PRESETS, PAST_PRESETS } from '@/lib/dates'
import { documentName } from '@/lib/country'

/** Cartera de la ruta activa: cifras arriba, chips de estado y búsqueda por cliente, cédula o número de crédito. */
export const useLoanList = () => {
  const { filters, search, filtered, clearFilters } = useListFilters({ filter: 'active', date_by: 'start', date_from: null, date_to: null, frequency: null, origin: null })
  const today = useBusinessDay()
  // El atajo elegido ("Últimos 7 días") solo sirve para el rótulo; al API van date_from y date_to.
  const preset = ref(null)
  const dateRange = computed({
    get: () => (filters.date_from ? { from: filters.date_from, to: filters.date_to, preset: preset.value } : null),
    set: (value) => {
      preset.value = value?.preset ?? null
      filters.date_from = value?.from ?? null
      filters.date_to = value?.to ?? null
    },
  })
  const dateBy = computed({ get: () => filters.date_by, set: (value) => { filters.date_by = value } })
  const { page, isLoading, isFetching } = useGetAllLoans(filters)
  const { summary } = useGetLoanSummary()
  const state = useListState(filters, page)

  const rows = computed(() => (page.value?.items ?? []).map((loan) => {
    const plural = (LOAN_FREQUENCY_PLURAL[loan.frequency] ?? '').replace('{n}', loan.every_days ?? 2)
    return {
      ...loan,
      balanceLabel: money(loan.balance),
      progress: loan.total ? Math.round((loan.paid / loan.total) * 100) : 0,
      progressLabel: `${loan.paid_installments} de ${loan.installments_count} cuotas`,
      detail: `${loan.code} · ${personDocument(loan.client?.document_number)}`,
      terms: `${loan.installments_count} cuotas ${plural} de ${money(loan.installment_amount)}`,
      showTo: { name: 'loans-show', params: { id: loan.id } },
    }
  }))

  const kpis = computed(() => {
    const value = summary.value
    if (!value) return []
    return [
      { label: 'Capital prestado', value: moneyShort(value.lent) },
      { label: 'Por cobrar', value: moneyShort(value.outstanding) },
      { label: 'Vencido', value: moneyShort(value.overdue) },
      { label: 'Seguros y cargos', value: moneyShort(value.charges ?? 0) },
      { label: 'Por aprobar', value: String(value.pending) },
    ]
  })

  return {
    ...state,
    filters,
    search,
    filtered,
    clearFilters,
    isLoading,
    isFetching,
    rows,
    kpis,
    columns: LOAN_COLUMNS,
    filterOptions: LOAN_FILTERS,
    today,
    dateRange,
    dateBy,
    dateFields: LOAN_DATE_FIELDS,
    frequencyOptions: LOAN_FREQUENCY_FILTERS,
    originOptions: LOAN_ORIGIN_FILTERS,
    datePresets: computed(() => (filters.date_by === 'end' ? FUTURE_PRESETS : PAST_PRESETS)),
    setFilter: (value) => { filters.filter = value },
    eyebrow: computed(() => (summary.value ? `En la calle ${money(summary.value.outstanding)}` : 'Cobro')),
    summaryLabel: computed(() => (state.total.value === 1 ? '1 crédito' : `${state.total.value} créditos`)),
    empty: computed(() => (filtered.value
      ? { title: 'Sin resultados', text: 'Ningún crédito coincide con la búsqueda y los filtros.' }
      : { title: 'Aún no hay créditos activos', text: `Presta el primero: empieza por ${documentName('el')} del cliente.` })),
    headerAction: computed(() => (validatePermissions('loans-create') ? { label: 'Nuevo crédito', to: { name: 'loans-create' }, icon: 'icon-[solar--hand-money-linear]' } : null)),
  }
}
