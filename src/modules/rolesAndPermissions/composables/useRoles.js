import { computed, reactive, ref, watch } from 'vue'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { useRouter } from 'vue-router'
import { createQueryKeys, toPage } from '@/lib/query'
import { createRole, getAllRoles, getPermissions, getRoleById, updateRole } from '@/modules/rolesAndPermissions/repositories'
import { useApiErrors, useApiSuccess } from '@/composables/api'
import { useListState } from '@/composables/data'
import { validatePermissions } from '@/plugins/permissions'

export const roleKeys = createQueryKeys('roles')
export const permissionKeys = createQueryKeys('permissions')

const ROLE_COLUMNS = [
  { field: 'name', header: 'Rol' },
  { field: 'permissionsLabel', header: 'Permisos' },
  { field: 'actions', header: '', align: 'right' },
]

export const useGetAllRoles = () => {
  const filters = reactive({ page: 1, limit: 50, search: '' })
  watch(() => filters.search, () => { filters.page = 1 })
  const query = useQuery({
    queryKey: computed(() => roleKeys.list({ ...filters })),
    queryFn: () => getAllRoles({ ...filters }),
    placeholderData: keepPreviousData,
    select: toPage,
  })
  const page = computed(() => query.data.value?.page ?? 1)
  const lastPage = computed(() => query.data.value?.lastPage ?? 1)
  const prev = () => { if (page.value > 1) filters.page -= 1 }
  const next = () => { if (page.value < lastPage.value) filters.page += 1 }
  return { filters, roles: query.data, isLoading: query.isLoading, isFetching: query.isFetching, isError: query.isError, page, lastPage, prev, next }
}

export const useRoleList = () => {
  const list = useGetAllRoles()
  const state = useListState(list.filters, list.roles)
  const canCreate = computed(() => validatePermissions('roles-create'))
  const canUpdate = computed(() => validatePermissions('roles-update'))
  const rows = computed(() => (list.roles.value?.items ?? []).map((role) => {
    const count = role.permissions?.length ?? 0
    return {
      ...role,
      permissionsLabel: count === 1 ? '1 permiso' : `${count} permisos`,
      groups: [...new Set((role.permissions ?? []).map((permission) => permission.group))],
      editTo: { name: 'roles-edit', params: { id: role.id } },
    }
  }))
  const summary = computed(() => (state.total.value === 1 ? '1 rol' : `${state.total.value} roles`))

  return { ...list, ...state, columns: ROLE_COLUMNS, rows, summary, canCreate, canUpdate, createTo: { name: 'roles-create' } }
}

export const useCountRoles = (enabled) => {
  const query = useQuery({
    queryKey: roleKeys.list({ page: 1, limit: 1, search: '' }),
    queryFn: () => getAllRoles({ page: 1, limit: 1 }),
    enabled,
    select: toPage,
  })
  return { total: computed(() => query.data.value?.total ?? 0), isLoading: query.isLoading }
}

export const useGetRoleById = (id) => {
  const query = useQuery({
    queryKey: computed(() => roleKeys.detail(id.value ?? 'none')),
    queryFn: () => getRoleById(id.value),
    enabled: computed(() => !!id.value),
  })
  return { role: query.data, isLoading: query.isLoading }
}

export const useGetPermissions = () => {
  const query = useQuery({ queryKey: permissionKeys.lists(), queryFn: getPermissions })
  return { groups: query.data, isLoading: query.isLoading }
}

const useSave = (mutationFn) => {
  const errors = ref({})
  const queryClient = useQueryClient()
  const router = useRouter()
  const { handleApiError } = useApiErrors(errors)
  const { handleApiSuccess } = useApiSuccess()
  const { mutate, isPending } = useMutation({
    mutationFn,
    onMutate: () => { errors.value = {} },
    onSuccess: (data) => {
      handleApiSuccess(data)
      queryClient.invalidateQueries({ queryKey: roleKeys.all })
      router.push({ name: 'roles-list' })
    },
    onError: handleApiError,
  })
  return { mutate, isPending, errors }
}

export const useCreateRole = () => {
  const save = useSave(createRole)
  return { create: save.mutate, isPending: save.isPending, errors: save.errors }
}

export const useUpdateRole = () => {
  const save = useSave(({ id, ...payload }) => updateRole(id, payload))
  return { update: save.mutate, isPending: save.isPending, errors: save.errors }
}
