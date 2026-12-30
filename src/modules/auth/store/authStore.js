import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { setCountry } from '@/lib/country'

const decode = (value) => {
  if (!value) return []
  try { return JSON.parse(atob(value)) } catch { return [] }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(null)
  const tenant = ref(null)
  const tenantId = ref(null)
  const permissions = ref([])
  const roles = ref([])
  // Rutas en las que trabaja (todas con routes-all-access) y la activa, que viaja en X-Route-ID.
  const routes = ref([])
  const activeRouteId = ref(null)

  // La moneda, los celulares, los documentos y los festivos son los del país del negocio (también al abrir la app).
  watch(tenant, (value) => setCountry(value?.country, value?.currency), { immediate: true, flush: 'sync', deep: true })

  const isAuthenticated = computed(() => !!token.value)
  const hasTenant = computed(() => !!tenantId.value)
  const hasPermission = (permission) => permissions.value.includes(permission)
  const activeRoute = computed(() => routes.value.find((route) => route.id === activeRouteId.value) ?? null)

  function applySession({ user: nextUser, token: nextToken, tenant: nextTenant = null }) {
    user.value = nextUser
    token.value = nextToken
    tenant.value = nextTenant
    tenantId.value = nextTenant?.id ?? nextUser?.tenant_id ?? null
    permissions.value = decode(nextUser?.permissions)
    roles.value = decode(nextUser?.roles)
    routes.value = Array.isArray(nextUser?.routes) ? nextUser.routes : []
    if (!routes.value.some((route) => route.id === activeRouteId.value)) activeRouteId.value = routes.value[0]?.id ?? null
  }

  /** Perfil fresco de `auth/me`: mismo token, permisos, roles y rutas al día. */
  function applyProfile({ user: nextUser, tenant: nextTenant = null }) {
    applySession({ user: nextUser, tenant: nextTenant, token: token.value })
  }

  function setActiveRoute(routeId) {
    activeRouteId.value = routeId ?? null
  }

  function logout() {
    user.value = null
    token.value = null
    tenant.value = null
    tenantId.value = null
    permissions.value = []
    roles.value = []
    routes.value = []
    activeRouteId.value = null
  }

  return {
    user, token, tenant, tenantId, permissions, roles, routes, activeRouteId,
    isAuthenticated, hasTenant, hasPermission, activeRoute, applySession, applyProfile, setActiveRoute, logout,
  }
}, { persist: { pick: ['user', 'token', 'tenant', 'tenantId', 'permissions', 'roles', 'routes', 'activeRouteId'] } })
