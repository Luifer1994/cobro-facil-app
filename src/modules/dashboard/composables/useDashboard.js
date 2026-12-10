import { computed } from 'vue'
import { useAuthStore } from '@/modules/auth/store'
import { useCountUsers } from '@/modules/users/composables'
import { useCountRoles } from '@/modules/rolesAndPermissions/composables'
import { validatePermissions } from '@/plugins/permissions'
import { formatLongDate, greetingFor } from '@/lib/utils'

export const useDashboard = () => {
  const auth = useAuthStore()
  const inTenant = computed(() => auth.hasTenant)
  const canListUsers = computed(() => inTenant.value && validatePermissions('users-list'))
  const canListRoles = computed(() => inTenant.value && validatePermissions('roles-list'))
  const users = useCountUsers(canListUsers)
  const roles = useCountRoles(canListRoles)

  const firstName = computed(() => (auth.user?.name || '').split(' ')[0])
  const greeting = computed(() => `${greetingFor()}, ${firstName.value}`)
  const today = formatLongDate()
  const subtitle = computed(() => (inTenant.value
    ? `Estás en ${auth.tenant?.name}. Esto es lo que pasa hoy.`
    : 'Estás en el panel central de la plataforma.'))

  const stats = computed(() => [
    canListUsers.value && { key: 'users', label: 'Usuarios', value: users.total.value, hint: 'Con acceso a este negocio', icon: 'pi pi-users', loading: users.isLoading.value },
    canListRoles.value && { key: 'roles', label: 'Roles', value: roles.total.value, hint: 'Grupos de permisos', icon: 'pi pi-shield', loading: roles.isLoading.value },
    { key: 'permissions', label: 'Tus permisos', value: auth.permissions.length, hint: auth.roles?.[0] ? `Rol ${auth.roles[0]}` : 'Sin rol', icon: 'pi pi-key', loading: false },
  ].filter(Boolean))

  const shortcuts = computed(() => [
    inTenant.value && validatePermissions('users-create') && { key: 'new-user', to: { name: 'users-create' }, icon: 'pi pi-user-plus', title: 'Crear un usuario', description: 'Dale acceso y asígnale un rol.' },
    inTenant.value && validatePermissions('roles-create') && { key: 'new-role', to: { name: 'roles-create' }, icon: 'pi pi-shield', title: 'Crear un rol', description: 'Agrupa los permisos que necesita un equipo.' },
    canListUsers.value && { key: 'users', to: { name: 'users-list' }, icon: 'pi pi-users', title: 'Ver usuarios', description: 'Quién tiene acceso y con qué rol.' },
  ].filter(Boolean))

  return { greeting, today, subtitle, stats, shortcuts, isCentral: computed(() => !inTenant.value) }
}
