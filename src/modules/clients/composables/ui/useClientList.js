import { computed } from 'vue'
import { useListFilters, useListState } from '@/composables/data'
import { useGetAllClients } from '@/modules/clients/composables/queries'
import { CLIENT_COLUMNS, CLIENT_SCORE_OPTIONS, CLIENT_STATUS, CLIENT_STATUS_OPTIONS, PAY_SCORES } from '@/modules/clients/constants'
import { capitalize, documentName } from '@/lib/country'
import { documentNumber, personDocument, phone } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'

/**
 * Listado de clientes listo para AppPageHeader + AppDataView: búsqueda por nombre, cédula o celular, estado y puntaje de
 * cómo paga (A–D, del API; también sin señal). Los clientes son del negocio, no de una ruta.
 */
export const useClientList = () => {
  const { filters, search, filtered, clearFilters } = useListFilters({ blocked: null, score: null })
  const { page, isLoading, isFetching } = useGetAllClients(filters)
  const state = useListState(filters, page)
  const canCreate = computed(() => validatePermissions('clients-create'))

  const rows = computed(() => (page.value?.items ?? []).map((client) => {
    const documentLabel = documentNumber(client.document_number)
    return {
      ...client,
      documentLabel,
      phoneLabel: client.phone ? phone(client.phone) : 'Sin celular',
      detail: personDocument(client.document_number),
      status: client.is_blocked ? CLIENT_STATUS.blocked : CLIENT_STATUS.active,
      scoreLabel: client.pay_score ? PAY_SCORES[client.pay_score].label : 'Nuevo',
      scoreDetail: client.pay_score ? `${client.on_time_pct ?? 0} % a tiempo${client.overdue_installments ? ` · ${client.overdue_installments} vencida${client.overdue_installments === 1 ? '' : 's'}` : ''}` : 'Sin cuotas vencidas aún',
      showTo: { name: 'clients-show', params: { id: client.id } },
    }
  }))

  return {
    ...state,
    filters,
    search,
    filtered,
    clearFilters,
    isLoading,
    isFetching,
    rows,
    columns: computed(() => CLIENT_COLUMNS.map((column) => (column.field === 'documentLabel' ? { ...column, header: capitalize(documentName()) } : column))),
    statusOptions: CLIENT_STATUS_OPTIONS,
    scoreOptions: CLIENT_SCORE_OPTIONS,
    summary: computed(() => (state.total.value === 1 ? '1 cliente' : `${state.total.value} clientes`)),
    empty: computed(() => (filtered.value
      ? { title: 'Sin resultados', text: 'Ningún cliente coincide con la búsqueda o los filtros.' }
      : { title: 'Aún no hay clientes', text: `Registra el primero con su ${documentName()}.` })),
    headerAction: computed(() => (canCreate.value ? { label: 'Nuevo cliente', to: { name: 'clients-create' }, icon: 'icon-[solar--user-plus-linear]' } : null)),
  }
}
