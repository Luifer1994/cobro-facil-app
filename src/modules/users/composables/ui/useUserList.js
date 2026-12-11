import { computed } from 'vue'
import { useListFilters, useListState } from '@/composables/data'
import { withAllOption } from '@/lib/query'
import { useGetAllUsers } from '@/modules/users/composables/queries'
import { useGetRoleOptions } from '@/modules/rolesAndPermissions/composables'
import { USER_COLUMNS, USER_STATUS, USER_STATUS_OPTIONS } from '@/modules/users/constants'
import { useAuthStore } from '@/modules/auth/store'
import { phone } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'

/** Listado de usuarios listo para AppPageHeader + AppDataView: búsqueda, filtro de rol y estado. */
export const useUserList = () => {
  const auth = useAuthStore()
  const scope = computed(() => (auth.hasTenant ? 'este negocio' : 'la plataforma'))
  const { filters, search, filtered, clearFilters } = useListFilters({ role_id: null, active: null })
  const { page, isLoading, isFetching } = useGetAllUsers(filters)
  const state = useListState(filters, page)
  const { options: roles } = useGetRoleOptions()
  const canCreate = computed(() => validatePermissions('users-create'))

  const rows = computed(() => (page.value?.items ?? []).map((user) => ({
    ...user,
    roleName: user.roles?.[0]?.name ?? 'Sin rol',
    contact: user.phone ? phone(user.phone) : user.email ?? '',
    status: user.is_active ? USER_STATUS.active : USER_STATUS.inactive,
    editTo: { name: 'users-edit', params: { id: user.id } },
    // Sin detalle: tocar la fila abre el formulario.
    openTo: validatePermissions('users-update') ? { name: 'users-edit', params: { id: user.id } } : null,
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
    columns: USER_COLUMNS,
    roleOptions: computed(() => withAllOption('Todos los roles', roles.value)),
    statusOptions: USER_STATUS_OPTIONS,
    summary: computed(() => (state.total.value === 1 ? '1 usuario' : `${state.total.value} usuarios`)),
    empty: computed(() => (filtered.value
      ? { title: 'Sin resultados', text: 'Ningún usuario coincide con la búsqueda o los filtros.' }
      : { title: 'Aún no hay usuarios', text: `Crea el primero para darle acceso a ${scope.value}.` })),
    description: computed(() => `Quién entra a ${scope.value} y con qué rol.`),
    headerAction: computed(() => (canCreate.value ? { label: 'Nuevo usuario', to: { name: 'users-create' } } : null)),
    canUpdate: computed(() => validatePermissions('users-update')),
  }
}
