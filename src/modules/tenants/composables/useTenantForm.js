import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useCreateTenant, useGetTenantById, useUpdateTenant } from '@/modules/tenants/composables/useTenants'
import { createTenantSchema, tenantSchema } from '@/modules/tenants/validations'
import { useZodForm } from '@/lib/validation'
import { useBackNavigation } from '@/composables/navigation'

const emptyTenant = () => ({ name: '', admin_name: '', email: '', password: '', is_active: true })

export const useTenantForm = () => {
  const route = useRoute()
  const { goBack } = useBackNavigation()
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
  watch(createErrors, (value) => { form.apiErrors.value = value }, { deep: true })
  watch(updateErrors, (value) => { form.apiErrors.value = value }, { deep: true })

  const field = (key) => computed({
    get: () => form.values.value[key],
    set: (value) => { form.values.value[key] = value },
  })

  const error = (key) => form.fieldError(key) || ''
  const saving = computed(() => creating.value || updating.value)
  const title = computed(() => (editing.value ? 'Editar negocio' : 'Registrar negocio'))
  const description = computed(() => (editing.value
    ? 'Cambia el nombre o suspende el acceso de todo el negocio.'
    : 'Se crea su base de datos y el primer administrador, que luego agrega a su equipo.'))
  const slug = computed(() => tenant.value?.slug ?? '')
  const submitLabel = computed(() => (editing.value ? 'Guardar cambios' : 'Registrar negocio'))

  const save = () => form.submit((values) => {
    if (editing.value) update({ id: id.value, name: values.name, is_active: values.is_active })
    else create(values)
  })

  return {
    editing,
    loading: computed(() => editing.value && isLoading.value),
    title,
    description,
    slug,
    submitLabel,
    name: field('name'),
    adminName: field('admin_name'),
    email: field('email'),
    password: field('password'),
    isActive: field('is_active'),
    error,
    saving,
    save,
    cancel: goBack,
  }
}
