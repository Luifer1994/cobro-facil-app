import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGetTenantById } from '@/modules/tenants/composables/queries'
import { useCreateTenant, useUpdateTenant } from '@/modules/tenants/composables/mutations'
import { createTenantSchema, tenantSchema } from '@/modules/tenants/validations'
import { useZodForm } from '@/lib/validation'
import { shortDate } from '@/lib/format'
import { useBackNavigation } from '@/composables/navigation'
import { useConfirmDialog } from '@/composables/feedback'

const emptyTenant = () => ({ name: '', admin_name: '', email: '', password: '', is_active: true })

/**
 * Registrar negocio (nombre + su primer administrador) o editarlo (nombre y activo).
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
    form.reset({ ...emptyTenant(), name: value.name, is_active: value.is_active })
  }, { immediate: true })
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
    update({ id: id.value, name: values.name, is_active: values.is_active })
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
