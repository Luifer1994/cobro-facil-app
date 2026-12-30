import { computed } from 'vue'
import { useListFilters, useListState } from '@/composables/data'
import { countryOf } from '@/lib/country'
import { documentLabel, phoneInternational, shortDate } from '@/lib/format'
import { useGetAllTenants } from '@/modules/tenants/composables/queries'
import { TENANT_COLUMNS, TENANT_STATUS, TENANT_STATUS_OPTIONS } from '@/modules/tenants/constants'
import { validatePermissions } from '@/plugins/permissions'

const usersLabel = (count = 0) => (count === 1 ? '1 usuario' : `${count} usuarios`)

/** Negocios de la plataforma listos para AppPageHeader + AppDataView. Busca por nombre, documento o correo; filtra por estado. */
export const useTenantList = () => {
  const { filters, search, filtered, clearFilters } = useListFilters({ active: null })
  const { page, isLoading, isFetching } = useGetAllTenants(filters)
  const state = useListState(filters, page)
  const canCreate = computed(() => validatePermissions('tenants-create'))

  const rows = computed(() => (page.value?.items ?? []).map((tenant) => {
    const place = countryOf(tenant.country, tenant.currency)
    const createdLabel = tenant.created_at ? shortDate(tenant.created_at) : ''
    return {
      ...tenant,
      usersLabel: usersLabel(tenant.users_count),
      documentLabel: documentLabel(tenant.document_type, tenant.document_number, place) || 'Sin documento',
      phoneLabel: tenant.phone ? phoneInternational(tenant.phone, place) : 'Sin celular',
      countryLabel: place.name,
      createdLabel,
      cardDetail: `${place.name} · ${usersLabel(tenant.users_count)} · desde el ${createdLabel}`,
      status: tenant.is_active ? TENANT_STATUS.active : TENANT_STATUS.suspended,
      editTo: { name: 'tenants-edit', params: { id: tenant.id } },
      // Sin detalle: tocar la fila abre el formulario.
      openTo: validatePermissions('tenants-update') ? { name: 'tenants-edit', params: { id: tenant.id } } : null,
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
    columns: TENANT_COLUMNS,
    statusOptions: TENANT_STATUS_OPTIONS,
    summary: computed(() => (state.total.value === 1 ? '1 negocio' : `${state.total.value} negocios`)),
    empty: computed(() => (filtered.value
      ? { title: 'Sin resultados', text: 'Ningún negocio coincide con la búsqueda o el estado.' }
      : { title: 'Aún no hay negocios', text: 'Registra el primero: se crea su base de datos y su administrador.' })),
    headerAction: computed(() => (canCreate.value ? { label: 'Registrar negocio', to: { name: 'tenants-create' } } : null)),
    canUpdate: computed(() => validatePermissions('tenants-update')),
  }
}
