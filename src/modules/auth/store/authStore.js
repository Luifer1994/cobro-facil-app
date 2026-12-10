import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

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

  const isAuthenticated = computed(() => !!token.value)
  const hasTenant = computed(() => !!tenantId.value)
  const hasPermission = (permission) => permissions.value.includes(permission)

  function applySession({ user: nextUser, token: nextToken, tenant: nextTenant = null }) {
    user.value = nextUser
    token.value = nextToken
    tenant.value = nextTenant
    tenantId.value = nextTenant?.id ?? nextUser?.tenant_id ?? null
    permissions.value = decode(nextUser?.permissions)
    roles.value = decode(nextUser?.roles)
  }

  function logout() {
    user.value = null
    token.value = null
    tenant.value = null
    tenantId.value = null
    permissions.value = []
    roles.value = []
  }

  return { user, token, tenant, tenantId, permissions, roles, isAuthenticated, hasTenant, hasPermission, applySession, logout }
}, { persist: { pick: ['user', 'token', 'tenant', 'tenantId', 'permissions', 'roles'] } })
