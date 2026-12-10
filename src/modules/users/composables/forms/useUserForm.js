import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGetUserById } from '@/modules/users/composables/queries'
import { useCreateUser, useUpdateUser } from '@/modules/users/composables/mutations'
import { useGetRoleOptions } from '@/modules/rolesAndPermissions/composables'
import { createUserSchema, userSchema } from '@/modules/users/validations'
import { useZodForm } from '@/lib/validation'
import { useBackNavigation } from '@/composables/navigation'
import { useAuthStore } from '@/modules/auth/store'

const emptyUser = () => ({ name: '', email: '', password: '', role_id: null, is_active: true })

/** Crear y editar usuario (la ruta trae `id` al editar): detalle, roles, Zod, errores del API y guardar. */
export const useUserForm = () => {
  const route = useRoute()
  const { goBack } = useBackNavigation()
  const auth = useAuthStore()
  const id = computed(() => (route.params.id ? String(route.params.id) : null))
  const editing = computed(() => !!id.value)
  const { user, isLoading } = useGetUserById(id)
  const { options: roleOptions } = useGetRoleOptions()
  const { create, isPending: creating, errors: createErrors } = useCreateUser()
  const { update, isPending: updating, errors: updateErrors } = useUpdateUser()
  const form = useZodForm(computed(() => (editing.value ? userSchema : createUserSchema)), emptyUser)

  watch(user, (value) => {
    if (!value) return
    form.reset({ name: value.name, email: value.email, password: '', role_id: value.roles?.[0]?.id ?? null, is_active: value.is_active })
  }, { immediate: true })
  watch([createErrors, updateErrors], ([fromCreate, fromUpdate]) => { form.apiErrors.value = { ...fromCreate, ...fromUpdate } }, { deep: true })

  const field = (key) => computed({
    get: () => form.values.value[key],
    set: (value) => { form.values.value[key] = value },
  })

  const save = () => form.submit((values) => {
    const payload = { ...values }
    if (!payload.password) delete payload.password
    if (editing.value) update({ id: id.value, ...payload })
    else create(payload)
  })

  return {
    editing,
    loading: computed(() => editing.value && isLoading.value),
    title: computed(() => (editing.value ? 'Editar usuario' : 'Nuevo usuario')),
    description: computed(() => (editing.value ? 'Cambia sus datos, su rol o desactiva el acceso.' : `Crea un acceso para ${auth.hasTenant ? 'este negocio' : 'el equipo de la plataforma'} y asígnale un rol.`)),
    passwordHint: computed(() => (editing.value ? 'Déjala vacía para no cambiarla.' : 'Mínimo 8 caracteres.')),
    submitLabel: computed(() => (editing.value ? 'Guardar cambios' : 'Crear usuario')),
    name: field('name'),
    email: field('email'),
    password: field('password'),
    roleId: field('role_id'),
    isActive: field('is_active'),
    roleOptions,
    error: (key) => form.fieldError(key) || '',
    saving: computed(() => creating.value || updating.value),
    save,
    cancel: goBack,
  }
}
