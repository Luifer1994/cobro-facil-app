import { computed } from 'vue'
import { useAuthStore } from '@/modules/auth/store'
import { useCountUsers } from '@/modules/users/composables'
import { useCountRoles } from '@/modules/rolesAndPermissions/composables'
import { validatePermissions } from '@/plugins/permissions'
import { greetingFor } from '@/lib/utils'
import { longDate, number } from '@/lib/format'

export const useDashboard = () => {
  const auth = useAuthStore()
  const inTenant = computed(() => auth.hasTenant)
  const canListUsers = computed(() => inTenant.value && validatePermissions('users-list'))
  const canListRoles = computed(() => inTenant.value && validatePermissions('roles-list'))
  const users = useCountUsers(canListUsers)
  const roles = useCountRoles(canListRoles)

  const firstName = computed(() => (auth.user?.name || '').split(' ')[0])
  const greeting = computed(() => `${greetingFor()}, ${firstName.value}`)
  const today = longDate()
  const subtitle = computed(() => (inTenant.value
    ? `Estás en ${auth.tenant?.name}. Desde aquí manejas tu equipo y sus permisos.`
    : 'Estás en el panel central de la plataforma.'))

  const countValue = (query) => (query.isLoading.value ? '…' : number(query.total.value))
  const stats = computed(() => [
    canListUsers.value && { key: 'users', label: 'Usuarios', value: countValue(users), icon: 'icon-[solar--users-group-rounded-linear]', tone: 'primary' },
    canListRoles.value && { key: 'roles', label: 'Roles', value: countValue(roles), icon: 'icon-[solar--shield-check-linear]', tone: 'card' },
    { key: 'permissions', label: 'Tus permisos', value: number(auth.permissions.length), icon: 'icon-[solar--key-linear]', tone: 'card' },
  ].filter(Boolean))

  const shortcuts = computed(() => [
    inTenant.value && validatePermissions('users-create') && { key: 'new-user', to: { name: 'users-create' }, icon: 'icon-[solar--user-plus-rounded-linear]', title: 'Crear un usuario', subtitle: 'Dale acceso y asígnale un rol.' },
    inTenant.value && validatePermissions('roles-create') && { key: 'new-role', to: { name: 'roles-create' }, icon: 'icon-[solar--shield-plus-linear]', title: 'Crear un rol', subtitle: 'Agrupa los permisos que necesita un equipo.' },
    canListUsers.value && { key: 'users', to: { name: 'users-list' }, icon: 'icon-[solar--users-group-rounded-linear]', title: 'Ver usuarios', subtitle: 'Quién tiene acceso y con qué rol.' },
  ].filter(Boolean))

  const roleLabel = computed(() => auth.roles?.[0] ?? 'Sin rol')

  return { greeting, today, subtitle, stats, shortcuts, roleLabel, isCentral: computed(() => !inTenant.value) }
}
