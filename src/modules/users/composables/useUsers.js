import { computed, reactive, ref, watch } from 'vue'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { useRouter } from 'vue-router'
import { createQueryKeys, toPage } from '@/lib/query'
import { debounce } from '@/lib/utils'
import { createUser, getAllUsers, getUserById, updateUser } from '@/modules/users/repositories'
import { useApiErrors, useApiSuccess } from '@/composables/api'
import { validatePermissions } from '@/plugins/permissions'

export const userKeys = createQueryKeys('users')

const USER_COLUMNS = [
  { key: 'name', label: 'Usuario' },
  { key: 'role', label: 'Rol' },
  { key: 'status', label: 'Estado' },
  { key: 'actions', label: '', align: 'right', width: '4rem' },
]

export const useGetAllUsers = () => {
  const filters = reactive({ page: 1, limit: 10, search: '' })
  const search = ref('')
  watch(search, debounce((value) => { filters.search = value.trim() }, 300))
  watch(() => filters.search, () => { filters.page = 1 })

  const query = useQuery({
    queryKey: computed(() => userKeys.list({ ...filters })),
    queryFn: () => getAllUsers({ ...filters }),
    placeholderData: keepPreviousData,
    select: toPage,
  })

  const page = computed(() => query.data.value?.page ?? 1)
  const lastPage = computed(() => query.data.value?.lastPage ?? 1)
  const prev = () => { if (page.value > 1) filters.page -= 1 }
  const next = () => { if (page.value < lastPage.value) filters.page += 1 }

  return { filters, search, users: query.data, isLoading: query.isLoading, isError: query.isError, refetch: query.refetch, page, lastPage, prev, next }
}

export const useUserList = () => {
  const list = useGetAllUsers()
  const canCreate = computed(() => validatePermissions('users-create'))
  const canUpdate = computed(() => validatePermissions('users-update'))
  const rows = computed(() => (list.users.value?.items ?? []).map((user) => ({
    ...user,
    roleName: user.roles?.[0]?.name ?? 'Sin rol',
    status: user.is_active ? { label: 'Activo', severity: 'success' } : { label: 'Inactivo', severity: 'secondary' },
    editTo: { name: 'users-edit', params: { id: user.id } },
  })))
  const total = computed(() => list.users.value?.total ?? 0)
  const perPage = computed(() => list.users.value?.perPage ?? list.filters.limit)
  const summary = computed(() => (total.value === 1 ? '1 usuario' : `${total.value} usuarios`))
  const empty = computed(() => (list.filters.search
    ? { title: 'Sin resultados', text: `Ningún usuario coincide con “${list.filters.search}”.` }
    : { title: 'Aún no hay usuarios', text: 'Crea el primero para darle acceso a este negocio.' }))

  return { ...list, columns: USER_COLUMNS, rows, total, perPage, summary, empty, canCreate, canUpdate, createTo: { name: 'users-create' } }
}

export const useCountUsers = (enabled) => {
  const query = useQuery({
    queryKey: userKeys.list({ page: 1, limit: 1, search: '' }),
    queryFn: () => getAllUsers({ page: 1, limit: 1 }),
    enabled,
    select: toPage,
  })
  return { total: computed(() => query.data.value?.total ?? 0), isLoading: query.isLoading }
}

export const useGetUserById = (id) => {
  const query = useQuery({
    queryKey: computed(() => userKeys.detail(id.value ?? 'none')),
    queryFn: () => getUserById(id.value),
    enabled: computed(() => !!id.value),
  })
  return { user: query.data, isLoading: query.isLoading }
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
      queryClient.invalidateQueries({ queryKey: userKeys.all })
      router.push({ name: 'users-list' })
    },
    onError: handleApiError,
  })
  return { mutate, isPending, errors }
}

export const useCreateUser = () => {
  const save = useSave(createUser)
  return { create: save.mutate, isPending: save.isPending, errors: save.errors }
}

export const useUpdateUser = () => {
  const save = useSave(({ id, ...payload }) => updateUser(id, payload))
  return { update: save.mutate, isPending: save.isPending, errors: save.errors }
}
