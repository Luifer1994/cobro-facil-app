import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { MENU } from '@/config/navigation'
import { useAuthStore } from '@/modules/auth/store'
import { useLogout } from '@/modules/auth/composables'
import { useTheme } from '@/composables/ui'
import { useBackNavigation } from '@/composables/navigation'
import { validatePermissions } from '@/plugins/permissions'

export const useAppShell = () => {
  const auth = useAuthStore()
  const route = useRoute()
  const { logout, isPending } = useLogout()
  const { themeIcon, themeLabel, toggleTheme } = useTheme()
  const { canGoBack, goBack } = useBackNavigation()

  const items = computed(() => MENU.filter((item) => {
    if (item.requiresTenant && !auth.hasTenant) return false
    return !item.permission || validatePermissions(item.permission)
  }))
  const workspace = computed(() => ({
    name: auth.tenant?.name || 'Panel central',
    kind: auth.hasTenant ? 'Negocio' : 'Plataforma',
  }))
  const user = computed(() => ({
    name: auth.user?.name || '',
    email: auth.user?.email || '',
    role: auth.roles?.[0] || '',
  }))
  const crumbs = computed(() => {
    const titles = route.matched.map((record) => record.meta?.title).filter(Boolean)
    return [...new Set(titles)]
  })
  const title = computed(() => route.meta.title || 'Inicio')

  return {
    items,
    workspace,
    user,
    crumbs,
    title,
    themeIcon,
    themeLabel,
    canGoBack,
    goBack,
    loggingOut: isPending,
    signOut: () => logout(),
    switchTheme: () => toggleTheme(),
  }
}
