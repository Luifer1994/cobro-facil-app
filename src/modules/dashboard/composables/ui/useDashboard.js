import { computed } from 'vue'
import { useAuthStore } from '@/modules/auth/store'
import { useGetUsersCount } from '@/modules/users/composables'
import { useGetRolesCount } from '@/modules/rolesAndPermissions/composables'
import { useGetTenantsCount } from '@/modules/tenants/composables'
import { validatePermissions } from '@/plugins/permissions'
import { greetingFor } from '@/lib/utils'
import { longDate, number } from '@/lib/format'

export const useDashboard = () => {
  const auth = useAuthStore()
  const inTenant = computed(() => auth.hasTenant)
  const canListUsers = computed(() => inTenant.value && validatePermissions('users-list'))
  const canListRoles = computed(() => inTenant.value && validatePermissions('roles-list'))
  const canListTenants = computed(() => !inTenant.value && validatePermissions('tenants-list'))
  const users = useGetUsersCount(canListUsers)
  const roles = useGetRolesCount(canListRoles)
  const tenants = useGetTenantsCount(canListTenants)
  const activeTenants = useGetTenantsCount(canListTenants, true)

  const firstName = computed(() => (auth.user?.name || '').split(' ')[0])
  const greeting = computed(() => `${greetingFor()}, ${firstName.value}`)
  const today = longDate()
  const subtitle = computed(() => (inTenant.value
    ? `Estás en ${auth.tenant?.name}. Desde aquí manejas tu equipo y sus permisos.`
    : 'Panel de la plataforma. Aquí registras los negocios y les entregas su acceso.'))

  const countValue = (query) => (query.isLoading.value ? '…' : number(query.total.value))
  const stats = computed(() => [
    canListTenants.value && { key: 'tenants', label: 'Negocios', value: countValue(tenants), icon: 'icon-[solar--shop-2-linear]', tone: 'primary' },
    canListTenants.value && { key: 'active-tenants', label: 'Activos', value: countValue(activeTenants), icon: 'icon-[solar--check-circle-linear]', tone: 'card' },
    canListUsers.value && { key: 'users', label: 'Usuarios', value: countValue(users), icon: 'icon-[solar--users-group-rounded-linear]', tone: 'primary' },
    canListRoles.value && { key: 'roles', label: 'Roles', value: countValue(roles), icon: 'icon-[solar--shield-check-linear]', tone: 'card' },
    inTenant.value && { key: 'permissions', label: 'Tus permisos', value: number(auth.permissions.length), icon: 'icon-[solar--key-linear]', tone: 'card' },
  ].filter(Boolean))

  const shortcuts = computed(() => [
    !inTenant.value && validatePermissions('tenants-create') && { key: 'new-tenant', to: { name: 'tenants-create' }, icon: 'icon-[solar--shop-2-linear]', title: 'Registrar un negocio', subtitle: 'Crea su base de datos y el acceso del dueño.' },
    canListTenants.value && { key: 'tenants', to: { name: 'tenants-list' }, icon: 'icon-[solar--buildings-2-linear]', title: 'Ver negocios', subtitle: 'Cuáles están activos y cuáles suspendidos.' },
    inTenant.value && validatePermissions('users-create') && { key: 'new-user', to: { name: 'users-create' }, icon: 'icon-[solar--user-plus-rounded-linear]', title: 'Crear un usuario', subtitle: 'Dale acceso y asígnale un rol.' },
    inTenant.value && validatePermissions('roles-create') && { key: 'new-role', to: { name: 'roles-create' }, icon: 'icon-[solar--shield-plus-linear]', title: 'Crear un rol', subtitle: 'Agrupa los permisos que necesita un equipo.' },
    canListUsers.value && { key: 'users', to: { name: 'users-list' }, icon: 'icon-[solar--users-group-rounded-linear]', title: 'Ver usuarios', subtitle: 'Quién tiene acceso y con qué rol.' },
  ].filter(Boolean))

  const roleLabel = computed(() => (inTenant.value ? (auth.roles?.[0] ?? 'Sin rol') : 'Dueño de la plataforma'))

  return { greeting, today, subtitle, stats, shortcuts, roleLabel }
}
