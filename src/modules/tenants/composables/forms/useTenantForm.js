import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGetTenantById } from '@/modules/tenants/composables/queries'
import { useCreateTenant, useUpdateTenant } from '@/modules/tenants/composables/mutations'
import { createTenantSchema, tenantSchema } from '@/modules/tenants/validations'
import { DEFAULT_TENANT_DOCUMENT_TYPE, TENANT_DOCUMENT_TYPES } from '@/modules/tenants/constants'
import { useZodForm } from '@/lib/validation'
import { normalizeDocument, shortDate } from '@/lib/format'
import { useBackNavigation } from '@/composables/navigation'
import { useConfirmDialog } from '@/composables/feedback'

const emptyTenant = () => ({
  name: '',
  document_type: DEFAULT_TENANT_DOCUMENT_TYPE,
  document_number: '',
  phone: '',
  admin_name: '',
  email: '',
  password: '',
  is_active: true,
})

/**
 * Registrar negocio (datos, documento, celular y su primer administrador) o editarlo.
 * El correo es uno solo: el del negocio y el acceso de su administrador; al editar no cambia.
 * Suspender pide confirmación: deja sin acceso a todo su equipo.
 */
export const useTenantForm = () => {
  const route = useRoute()
  const { goBack } = useBackNavigation()
  const { confirm } = useConfirmDialog()
  const id = computed(() => (route.params.id ? String(route.params.id) : null))
  const editing = computed(() => !!id.value)
  const { tenant, isLoading } = useGetTenantById(id)
  const { create, isPending: creating, errors: createErrors } = useCreateTenant()
  const { update, isPending: updating, errors: updateErrors } = useUpdateTenant()
  const form = useZodForm(computed(() => (editing.value ? tenantSchema : createTenantSchema)), emptyTenant)

  watch(tenant, (value) => {
    if (!value) return
    form.reset({
      ...emptyTenant(),
      name: value.name,
      document_type: value.document_type ?? DEFAULT_TENANT_DOCUMENT_TYPE,
      document_number: value.document_number ?? '',
      phone: value.phone ?? '',
      is_active: value.is_active,
    })
  }, { immediate: true })
  watch(() => form.values.value.document_type, (type, previous) => {
    if (previous && type !== previous) form.values.value.document_number = normalizeDocument(form.values.value.document_number, type)
  })
  watch([createErrors, updateErrors], ([fromCreate, fromUpdate]) => { form.apiErrors.value = { ...fromCreate, ...fromUpdate } }, { deep: true })

  const field = (key) => computed({
    get: () => form.values.value[key],
    set: (value) => { form.values.value[key] = value },
  })

  const details = computed(() => {
    if (!tenant.value) return 'El identificador se arma solo con el nombre.'
    const users = tenant.value.users_count === 1 ? '1 usuario' : `${tenant.value.users_count ?? 0} usuarios`
    return `${tenant.value.slug} · ${users} · desde el ${shortDate(tenant.value.created_at)}`
  })

  const confirmSuspend = (name) => confirm({
    header: `¿Suspender ${name}?`,
    message: 'Nadie de este negocio podrá iniciar sesión hasta que lo vuelvas a activar. Sus datos no se borran.',
    acceptLabel: 'Suspender',
    danger: true,
  })

  const save = () => form.submit(async (values) => {
    if (!editing.value) return create(values)
    if (tenant.value?.is_active && !values.is_active && !(await confirmSuspend(values.name))) return
    const { name, document_type, document_number, phone, is_active } = values
    update({ id: id.value, name, document_type, document_number, phone, is_active })
  })

  return {
    editing,
    loading: computed(() => editing.value && isLoading.value),
    title: computed(() => (editing.value ? 'Editar negocio' : 'Registrar negocio')),
    description: computed(() => (editing.value
      ? 'Cambia el nombre o suspende el acceso de todo el negocio.'
      : 'Se crea su base de datos y el primer administrador, que luego agrega a su equipo.')),
    details,
    submitLabel: computed(() => (editing.value ? 'Guardar cambios' : 'Registrar negocio')),
    name: field('name'),
    documentType: field('document_type'),
    documentNumber: field('document_number'),
    phone: field('phone'),
    documentTypes: TENANT_DOCUMENT_TYPES,
    accessEmail: computed(() => tenant.value?.email ?? ''),
    adminName: field('admin_name'),
    email: field('email'),
    password: field('password'),
    isActive: field('is_active'),
    error: (key) => form.fieldError(key) || '',
    saving: computed(() => creating.value || updating.value),
    save,
    cancel: goBack,
  }
}
