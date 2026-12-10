import { computed } from 'vue'
import { useListFilters, useListState } from '@/composables/data'
import { useGetAllLoans, useGetLoanSummary } from '@/modules/loans/composables/queries'
import { LOAN_COLUMNS, LOAN_FILTERS, LOAN_FREQUENCY_PLURAL } from '@/modules/loans/constants'
import { documentNumber, money, moneyShort } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'

/** Cartera de la ruta activa: cifras arriba, chips de estado y búsqueda por cliente, cédula o número de crédito. */
export const useLoanList = () => {
  const { filters, search, filtered, clearFilters } = useListFilters({ filter: 'active' })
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
      detail: `${loan.code} · CC ${documentNumber(loan.client?.document_number, 'CC')}`,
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
    setFilter: (value) => { filters.filter = value },
    eyebrow: computed(() => (summary.value ? `En la calle ${money(summary.value.outstanding)}` : 'Cobro')),
    summaryLabel: computed(() => (state.total.value === 1 ? '1 crédito' : `${state.total.value} créditos`)),
    empty: computed(() => (filtered.value
      ? { title: 'Sin resultados', text: 'Ningún crédito coincide con la búsqueda o el estado.' }
      : { title: 'Aún no hay créditos activos', text: 'Presta el primero: empieza por la cédula del cliente.' })),
    headerAction: computed(() => (validatePermissions('loans-create') ? { label: 'Nuevo crédito', to: { name: 'loans-create' }, icon: 'icon-[solar--hand-money-linear]' } : null)),
  }
}
