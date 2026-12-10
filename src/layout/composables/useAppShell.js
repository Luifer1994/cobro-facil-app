import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { MENU } from '@/config/navigation'
import { useAuthStore } from '@/modules/auth/store'
import { useLogout } from '@/modules/auth/composables'
import { useTheme } from '@/composables/ui'
import { validatePermissions } from '@/plugins/permissions'

const groupItems = (items) => items.reduce((groups, item) => {
  const last = groups.at(-1)
  if (last && last.name === item.group) last.items.push(item)
  else groups.push({ name: item.group ?? '', items: [item] })
  return groups
}, [])

const initialsOf = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join('').toUpperCase()

export const useAppShell = () => {
  const auth = useAuthStore()
  const route = useRoute()
  const router = useRouter()
  const { logout, isPending } = useLogout()
  const { toggle } = useTheme()

  const items = computed(() => MENU.filter((item) => {
    if (!router.hasRoute(item.to)) return false
    if (item.requiresTenant && !auth.hasTenant) return false
    if (item.centralOnly && auth.hasTenant) return false
    return !item.permission || validatePermissions(item.permission)
  }))
  const groups = computed(() => groupItems(items.value))
  const dockItems = computed(() => items.value.slice(0, 5))

  const workspace = computed(() => ({
    name: auth.tenant?.name || 'Panel central',
    short: initialsOf(auth.tenant?.name || 'Cobro Fácil'),
    kind: auth.hasTenant ? (auth.activeRoute ? `Ruta ${auth.activeRoute.name}` : 'Negocio') : 'Plataforma',
  }))
  const user = computed(() => ({ name: auth.user?.name || '', email: auth.user?.email || auth.user?.phone || '', role: auth.roles?.[0] || '' }))
  const userMenu = computed(() => [
    { label: 'Cambiar tema', icon: 'icon-[solar--moon-linear]', command: toggle },
    { label: 'Cerrar sesión', icon: 'icon-[solar--logout-2-linear]', danger: true, command: () => logout() },
  ])

  const title = computed(() => route.meta.title || 'Inicio')
  const backTo = computed(() => route.meta.back ?? null)
  const hideDock = computed(() => !!route.meta.hideBottomNav)

  return { items, groups, dockItems, workspace, user, userMenu, title, backTo, hideDock, home: 'dashboard', loggingOut: isPending }
}
