import { computed } from 'vue'
import { useListFilters, useListState } from '@/composables/data'
import { useGetAllRoles } from '@/modules/rolesAndPermissions/composables/queries'
import { ROLE_COLUMNS } from '@/modules/rolesAndPermissions/constants'
import { validatePermissions } from '@/plugins/permissions'

const permissionsLabel = (count) => (count === 1 ? '1 permiso' : `${count} permisos`)

/** Listado de roles listo para AppPageHeader + AppDataView. Solo búsqueda: son pocos. */
export const useRoleList = () => {
  const { filters, search, filtered, clearFilters } = useListFilters()
  const { page, isLoading, isFetching } = useGetAllRoles(filters)
  const state = useListState(filters, page)
  const canCreate = computed(() => validatePermissions('roles-create'))
  const canUpdate = computed(() => validatePermissions('roles-update'))

  const rows = computed(() => (page.value?.items ?? []).map((role) => ({
    ...role,
    permissionsLabel: role.is_protected ? 'Todos los permisos' : permissionsLabel(role.permissions?.length ?? 0),
    editTo: canUpdate.value && !role.is_protected ? { name: 'roles-edit', params: { id: role.id } } : null,
    // Sin detalle: tocar la fila abre el formulario (los protegidos no se tocan).
    openTo: canUpdate.value && !role.is_protected ? { name: 'roles-edit', params: { id: role.id } } : null,
  })))

  return {
    ...state,
    search,
    filtered,
    clearFilters,
    isLoading,
    isFetching,
    rows,
    columns: ROLE_COLUMNS,
    summary: computed(() => (state.total.value === 1 ? '1 rol' : `${state.total.value} roles`)),
    empty: computed(() => (filtered.value
      ? { title: 'Sin resultados', text: 'Ningún rol coincide con la búsqueda.' }
      : { title: 'Aún no hay roles', text: 'Crea un rol para empezar a repartir permisos.' })),
    headerAction: computed(() => (canCreate.value ? { label: 'Nuevo rol', to: { name: 'roles-create' } } : null)),
  }
}
