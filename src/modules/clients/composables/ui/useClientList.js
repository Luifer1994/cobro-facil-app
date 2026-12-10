import { computed } from 'vue'
import { useListFilters, useListState } from '@/composables/data'
import { useGetAllClients } from '@/modules/clients/composables/queries'
import { CLIENT_COLUMNS, CLIENT_STATUS, CLIENT_STATUS_OPTIONS } from '@/modules/clients/constants'
import { documentNumber, phone } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'

/** Listado de clientes listo para AppPageHeader + AppDataView: búsqueda por nombre, cédula o celular, y estado. Los clientes son del negocio, no de una ruta. */
export const useClientList = () => {
  const { filters, search, filtered, clearFilters } = useListFilters({ blocked: null })
  const { page, isLoading, isFetching } = useGetAllClients(filters)
  const state = useListState(filters, page)
  const canCreate = computed(() => validatePermissions('clients-create'))
  const canUpdate = computed(() => validatePermissions('clients-update'))

  const rows = computed(() => (page.value?.items ?? []).map((client) => {
    const documentLabel = documentNumber(client.document_number, 'CC')
    return {
      ...client,
      documentLabel,
      phoneLabel: client.phone ? phone(client.phone) : 'Sin celular',
      detail: `CC ${documentLabel}`,
      status: client.is_blocked ? CLIENT_STATUS.blocked : CLIENT_STATUS.active,
      showTo: { name: 'clients-show', params: { id: client.id } },
      editTo: { name: 'clients-edit', params: { id: client.id } },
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
    columns: CLIENT_COLUMNS,
    statusOptions: CLIENT_STATUS_OPTIONS,
    summary: computed(() => (state.total.value === 1 ? '1 cliente' : `${state.total.value} clientes`)),
    empty: computed(() => (filtered.value
      ? { title: 'Sin resultados', text: 'Ningún cliente coincide con la búsqueda o los filtros.' }
      : { title: 'Aún no hay clientes', text: 'Registra el primero con su cédula.' })),
    headerAction: computed(() => (canCreate.value ? { label: 'Nuevo cliente', to: { name: 'clients-create' }, icon: 'icon-[solar--user-plus-linear]' } : null)),
    canUpdate,
  }
}
