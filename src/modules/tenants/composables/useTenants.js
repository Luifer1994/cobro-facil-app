import { computed, reactive, ref, watch } from 'vue'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { useRouter } from 'vue-router'
import { createQueryKeys, toPage } from '@/lib/query'
import { debounce } from '@/lib/utils'
import { shortDate } from '@/lib/format'
import { createTenant, getAllTenants, getTenantById, updateTenant } from '@/modules/tenants/repositories'
import { useApiErrors, useApiSuccess } from '@/composables/api'
import { useListState } from '@/composables/data'
import { validatePermissions } from '@/plugins/permissions'

export const tenantKeys = createQueryKeys('tenants')

const TENANT_COLUMNS = [
  { field: 'name', header: 'Negocio' },
  { field: 'createdLabel', header: 'Registrado', hideMd: true },
  { field: 'status', header: 'Estado' },
  { field: 'actions', header: '', align: 'right' },
]

export const useGetAllTenants = () => {
  const filters = reactive({ page: 1, limit: 10, search: '' })
  const search = ref('')
  watch(search, debounce((value) => { filters.search = value.trim() }, 300))
  watch(() => filters.search, () => { filters.page = 1 })

  const query = useQuery({
    queryKey: computed(() => tenantKeys.list({ ...filters })),
    queryFn: () => getAllTenants({ ...filters }),
    placeholderData: keepPreviousData,
    select: toPage,
  })

  return {
    filters,
    search,
    tenants: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    refetch: query.refetch,
  }
}

export const useTenantList = () => {
  const list = useGetAllTenants()
  const state = useListState(list.filters, list.tenants)
  const canCreate = computed(() => validatePermissions('tenants-create'))
  const canUpdate = computed(() => validatePermissions('tenants-update'))
  const rows = computed(() => (list.tenants.value?.items ?? []).map((tenant) => ({
    ...tenant,
    createdLabel: tenant.created_at ? shortDate(tenant.created_at) : '',
    status: tenant.is_active ? { label: 'Activo', tone: 'success' } : { label: 'Suspendido', tone: 'neutral' },
    editTo: { name: 'tenants-edit', params: { id: tenant.id } },
  })))
  const summary = computed(() => (state.total.value === 1 ? '1 negocio' : `${state.total.value} negocios`))
  const empty = computed(() => (list.filters.search
    ? { title: 'Sin resultados', text: `Ningún negocio coincide con “${list.filters.search}”.` }
    : { title: 'Aún no hay negocios', text: 'Registra el primero: se crea su base de datos y su administrador.' }))

  return {
    ...list,
    ...state,
    columns: TENANT_COLUMNS,
    rows,
    summary,
    empty,
    canCreate,
    canUpdate,
    createTo: { name: 'tenants-create' },
  }
}

export const useCountTenants = (enabled, active = undefined) => {
  const params = active === undefined ? { page: 1, limit: 1 } : { page: 1, limit: 1, active: active ? 1 : 0 }
  const query = useQuery({
    queryKey: tenantKeys.list({ ...params, count: true }),
    queryFn: () => getAllTenants(params),
    enabled,
    select: toPage,
  })
  return { total: computed(() => query.data.value?.total ?? 0), isLoading: query.isLoading }
}

export const useGetTenantById = (id) => {
  const query = useQuery({
    queryKey: computed(() => tenantKeys.detail(id.value ?? 'none')),
    queryFn: () => getTenantById(id.value),
    enabled: computed(() => !!id.value),
  })
  return { tenant: query.data, isLoading: query.isLoading }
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
      queryClient.invalidateQueries({ queryKey: tenantKeys.all })
      router.push({ name: 'tenants-list' })
    },
    onError: handleApiError,
  })
  return { mutate, isPending, errors }
}

export const useCreateTenant = () => {
  const save = useSave(createTenant)
  return { create: save.mutate, isPending: save.isPending, errors: save.errors }
}

export const useUpdateTenant = () => {
  const save = useSave(({ id, ...payload }) => updateTenant(id, payload))
  return { update: save.mutate, isPending: save.isPending, errors: save.errors }
}
