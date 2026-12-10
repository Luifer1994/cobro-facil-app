import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useCreateUser, useGetUserById, useUpdateUser } from '@/modules/users/composables/useUsers'
import { useGetAllRoles } from '@/modules/rolesAndPermissions/composables'
import { createUserSchema, userSchema } from '@/modules/users/validations'
import { useZodForm } from '@/lib/validation'
import { useBackNavigation } from '@/composables/navigation'

const emptyUser = () => ({ name: '', email: '', password: '', role_id: null, is_active: true })

export const useUserForm = () => {
  const route = useRoute()
  const { goBack } = useBackNavigation()
  const id = computed(() => (route.params.id ? String(route.params.id) : null))
  const editing = computed(() => !!id.value)
  const { user, isLoading } = useGetUserById(id)
  const { roles } = useGetAllRoles()
  const { create, isPending: creating, errors: createErrors } = useCreateUser()
  const { update, isPending: updating, errors: updateErrors } = useUpdateUser()
  const form = useZodForm(computed(() => (editing.value ? userSchema : createUserSchema)), emptyUser)

  watch(user, (value) => {
    if (!value) return
    form.reset({
      name: value.name,
      email: value.email,
      password: '',
      role_id: value.roles?.[0]?.id ?? null,
      is_active: value.is_active,
    })
  }, { immediate: true })
  watch(createErrors, (value) => { form.apiErrors.value = value }, { deep: true })
  watch(updateErrors, (value) => { form.apiErrors.value = value }, { deep: true })

  const field = (key) => computed({
    get: () => form.values.value[key],
    set: (value) => { form.values.value[key] = value },
  })

  const name = field('name')
  const email = field('email')
  const password = field('password')
  const roleId = field('role_id')
  const isActive = field('is_active')
  const roleOptions = computed(() => (roles.value?.items ?? []).map((role) => ({ label: role.name, value: role.id })))
  const error = (key) => form.fieldError(key) || ''
  const saving = computed(() => creating.value || updating.value)
  const title = computed(() => (editing.value ? 'Editar usuario' : 'Nuevo usuario'))
  const description = computed(() => (editing.value
    ? 'Cambia sus datos, su rol o desactiva el acceso.'
    : 'Crea un acceso para este negocio y asígnale un rol.'))
  const passwordHint = computed(() => (editing.value ? 'Déjala vacía para no cambiarla.' : 'Mínimo 8 caracteres.'))
  const submitLabel = computed(() => (editing.value ? 'Guardar cambios' : 'Crear usuario'))

  const save = () => form.submit((values) => {
    const payload = { ...values }
    if (!payload.password) delete payload.password
    if (editing.value) update({ id: id.value, ...payload })
    else create(payload)
  })

  return {
    editing,
    loading: computed(() => editing.value && isLoading.value),
    title,
    description,
    passwordHint,
    submitLabel,
    name,
    email,
    password,
    roleId,
    isActive,
    roleOptions,
    error,
    saving,
    save,
    cancel: goBack,
  }
}
