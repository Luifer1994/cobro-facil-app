import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { DOCK_ACTIONS, MENU } from '@/config/navigation'
import { useAuthStore } from '@/modules/auth/store'
import { useLogout } from '@/modules/auth/composables'
import { useRefreshScreen } from '@/composables/query'
import { useRequestErrors } from '@/composables/feedback'
import { useIsPhone, useTheme } from '@/composables/ui'
import { validatePermissions } from '@/plugins/permissions'
import { safeReturnPath } from '@/lib/utils'
import { useOnlineOnly } from '@/sync/composables'
import { SYNC_PERMISSIONS } from '@/sync/registry'

const groupItems = (items) => items.reduce((groups, item) => {
  const last = groups.at(-1)
  if (last && last.name === item.group) last.items.push(item)
  else groups.push({ name: item.group ?? '', items: [item] })
  return groups
}, [])

const DOCK_SLOTS = 4

const initialsOf = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join('').toUpperCase()

export const useAppShell = () => {
  // Los errores de consultas al API se avisan aquí, una vez y claros (lib/http/requestErrors).
  useRequestErrors()
  const auth = useAuthStore()
  const route = useRoute()
  const router = useRouter()
  const { logout, isPending } = useLogout()
  const { isDark, toggle } = useTheme()
  const isPhone = useIsPhone()

  const { refresh, refreshing, status: sync } = useRefreshScreen()
  const { blocked: needsConnection, expired: graceExpired, graceHours } = useOnlineOnly()

  const items = computed(() => MENU.filter((item) => {
    if (!router.hasRoute(item.to)) return false
    if (item.requiresTenant && !auth.hasTenant) return false
    if (item.centralOnly && auth.hasTenant) return false
    // Un atajo que sobra si ya ve el módulo completo (el cobrador solo registra gastos; la oficina ve la lista).
    if (item.hideWith && validatePermissions(item.hideWith)) return false
    return !item.permission || validatePermissions(item.permission)
  }).map((item) => ({ ...item, needsConnection: sync.offline.value && !item.offline })))
  const groups = computed(() => groupItems(items.value))

  // Dock del celular como en el diseño: dos accesos, el botón flotante (la acción principal de DOCK_ACTIONS) al centro,
  // otro acceso y "Más" con todo el menú. Sin el botón flotante caben cinco. Si sobran ítems, el último lugar es "Más".
  const isUnder = (item) => {
    const base = router.resolve({ name: item.to }).path
    return base === '/' ? route.path === '/' : route.path === base || route.path.startsWith(`${base}/`)
  }
  const fab = computed(() => (auth.hasTenant ? DOCK_ACTIONS.find((action) => router.hasRoute(action.to) && validatePermissions(action.permission)) ?? null : null))
  const dockCandidates = computed(() => items.value.filter((item) => item.to !== fab.value?.to))
  const dockLinks = computed(() => {
    const slots = fab.value ? DOCK_SLOTS : DOCK_SLOTS + 1
    return dockCandidates.value.length > slots ? dockCandidates.value.slice(0, slots - 1) : dockCandidates.value
  })
  const hasMore = computed(() => dockCandidates.value.length > dockLinks.value.length)
  const moreOpen = ref(false)
  watch(() => route.fullPath, () => { moreOpen.value = false })
  const moreActive = computed(() => hasMore.value && !dockLinks.value.some(isUnder) && items.value.some(isUnder))
  const dockItems = computed(() => {
    const links = dockLinks.value.map((item) => ({ ...item, kind: 'link', active: isUnder(item) }))
    const tail = hasMore.value ? [{ kind: 'more', label: 'Más', icon: 'icon-[solar--hamburger-menu-linear]', to: 'more', active: moreActive.value || moreOpen.value }] : []
    const all = [...links, ...tail]
    if (!fab.value) return all
    const middle = Math.min(2, all.length)
    return [...all.slice(0, middle), { ...fab.value, kind: 'fab', active: isUnder(fab.value) }, ...all.slice(middle)]
  })
  const moreMenu = computed(() => items.value.map((item) => ({ ...item, active: isUnder(item) })))

  const workspace = computed(() => ({
    name: auth.tenant?.name || 'Panel central',
    short: initialsOf(auth.tenant?.name || 'Cobro Fácil'),
    kind: auth.hasTenant ? (auth.activeRoute ? `Ruta ${auth.activeRoute.name}` : 'Negocio') : 'Plataforma',
  }))
  const user = computed(() => ({ name: auth.user?.name || '', email: auth.user?.email || auth.user?.phone || '', role: auth.roles?.[0] || '' }))
  const userMenu = computed(() => [
    ...(auth.hasTenant && router.hasRoute('sync') ? [{ label: 'Sincronización', icon: 'icon-[solar--cloud-upload-linear]', command: () => router.push({ name: 'sync' }) }] : []),
    // Solo en el teléfono: en tablet y escritorio el botón de tema ya está junto al avatar. Dice a qué tema pasa.
    ...(isPhone.value ? [isDark.value
      ? { label: 'Tema claro', icon: 'icon-[solar--sun-2-linear]', command: toggle }
      : { label: 'Tema oscuro', icon: 'icon-[solar--moon-linear]', command: toggle }] : []),
    { label: 'Términos y privacidad', icon: 'icon-[solar--shield-check-linear]', command: () => router.push({ name: 'legal-terms', query: { from: route.fullPath } }) },
    { label: 'Cerrar sesión', icon: 'icon-[solar--logout-2-linear]', danger: true, command: () => logout() },
  ])

  const title = computed(() => route.meta.title || 'Inicio')
  // La flecha vuelve a donde estaba (`?from=`, p. ej. la ruta en el mapa); si no, a la pantalla de siempre.
  const backTo = computed(() => safeReturnPath(route.query.from) ?? route.meta.back ?? null)
  const hideDock = computed(() => !!route.meta.hideBottomNav)

  // Sincronización (solo dentro de un negocio con ruta): el botón de la barra, el banner y la pantalla "Necesitas conexión".
  const syncButton = computed(() => (auth.hasTenant && auth.activeRouteId && validatePermissions(SYNC_PERMISSIONS)
    ? { label: sync.label.value, tone: sync.tone.value, busy: refreshing.value, offline: sync.offline.value, pending: sync.pending.value }
    : null))
  const offlineBanner = computed(() => ({ offline: sync.offline.value, weak: sync.weakSignal.value }))
  const fallback = computed(() => {
    const item = items.value.find((candidate) => candidate.offline)
    return item ? { to: { name: item.to }, label: `Ir a ${item.label}` } : null
  })

  return {
    items, groups, dockItems, moreMenu, moreOpen, workspace, user, userMenu, title, backTo, hideDock, home: 'dashboard', loggingOut: isPending,
    syncButton, syncScreen: refresh, offlineBanner, needsConnection, fallback,
    graceExpired,
    graceText: `Llevas más de ${graceHours} horas sin conexión. Conéctate para seguir: lo que guardaste en el celular sigue ahí y sube apenas haya señal.`,
  }
}
