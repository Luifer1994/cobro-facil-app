import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGetUserById } from '@/modules/users/composables/queries'
import { useCreateUser, useUpdateUser } from '@/modules/users/composables/mutations'
import { useGetRoleOptions } from '@/modules/rolesAndPermissions/composables'
import { useGetCollectionRouteOptions } from '@/modules/collectionRoutes/composables/queries'
import { userSchemaFor } from '@/modules/users/validations'
import { useZodForm } from '@/lib/validation'
import { useBackNavigation } from '@/composables/navigation'
import { useAuthStore } from '@/modules/auth/store'

const COLLECTOR_KEYS = ['route_ids', 'daily_base', 'loan_limit', 'can_change_interest', 'require_payment_photo']

const emptyUser = () => ({
  name: '', email: '', phone: '', document_number: '', password: '', role_id: null, is_active: true,
  route_ids: [], daily_base: null, loan_limit: null, can_change_interest: false, require_payment_photo: false,
})

/** Crear y editar usuario (la ruta trae `id` al editar). En un negocio suma celular obligatorio y los datos de cobro. */
export const useUserForm = () => {
  const route = useRoute()
  const { goBack } = useBackNavigation()
  const auth = useAuthStore()
  const inTenant = computed(() => auth.hasTenant)
  const id = computed(() => (route.params.id ? String(route.params.id) : null))
  const editing = computed(() => !!id.value)
  const { user, isLoading } = useGetUserById(id)
  const { options: roleOptions } = useGetRoleOptions()
  const { options: routeOptions } = useGetCollectionRouteOptions(inTenant)
  const { create, isPending: creating, errors: createErrors } = useCreateUser()
  const { update, isPending: updating, errors: updateErrors } = useUpdateUser()
  const form = useZodForm(computed(() => userSchemaFor({ inTenant: inTenant.value, creating: !editing.value })), emptyUser)

  watch(user, (value) => {
    if (!value) return
    form.reset({
      name: value.name,
      email: value.email ?? '',
      phone: value.phone ?? '',
      document_number: value.document_number ?? '',
      password: '',
      role_id: value.roles?.[0]?.id ?? null,
      is_active: value.is_active,
      route_ids: (value.routes ?? []).map((item) => item.id),
      daily_base: value.daily_base ?? null,
      loan_limit: value.loan_limit ?? null,
      can_change_interest: !!value.can_change_interest,
      require_payment_photo: !!value.require_payment_photo,
    })
  }, { immediate: true })
  watch([createErrors, updateErrors], ([fromCreate, fromUpdate]) => { form.apiErrors.value = { ...fromCreate, ...fromUpdate } }, { deep: true })

  const field = (key) => computed({
    get: () => form.values.value[key],
    set: (value) => { form.values.value[key] = value },
  })

  const save = () => form.submit((values) => {
    const payload = { ...values }
    if (!payload.password) delete payload.password
    if (!inTenant.value) COLLECTOR_KEYS.forEach((key) => delete payload[key])
    if (editing.value) update({ id: id.value, ...payload })
    else create(payload)
  })

  return {
    editing,
    inTenant,
    loading: computed(() => editing.value && isLoading.value),
    title: computed(() => (editing.value ? 'Editar usuario' : 'Nuevo usuario')),
    description: computed(() => (editing.value ? 'Cambia sus datos, su rol o desactiva el acceso.' : `Crea un acceso para ${inTenant.value ? 'este negocio' : 'el equipo de la plataforma'} y asígnale un rol.`)),
    dataSubtitle: computed(() => (inTenant.value ? 'Entra con su celular o con su correo.' : 'Cómo aparece y con qué correo inicia sesión.')),
    passwordHint: computed(() => (editing.value ? 'Déjala vacía para no cambiarla.' : 'Mínimo 8 caracteres. Compártela con el usuario.')),
    submitLabel: computed(() => (editing.value ? 'Guardar cambios' : 'Crear usuario')),
    name: field('name'),
    email: field('email'),
    phone: field('phone'),
    documentNumber: field('document_number'),
    password: field('password'),
    roleId: field('role_id'),
    isActive: field('is_active'),
    routeIds: field('route_ids'),
    dailyBase: field('daily_base'),
    loanLimit: field('loan_limit'),
    canChangeInterest: field('can_change_interest'),
    requirePaymentPhoto: field('require_payment_photo'),
    roleOptions,
    routeOptions,
    error: (key) => form.fieldError(key) || '',
    saving: computed(() => creating.value || updating.value),
    save,
    cancel: goBack,
  }
}
