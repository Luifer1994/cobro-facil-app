import { createRouter, createWebHistory } from 'vue-router'
import authRoutes from '@/modules/auth/router'
import dashboardRoutes from '@/modules/dashboard/router'
import userRoutes from '@/modules/users/router'
import roleRoutes from '@/modules/rolesAndPermissions/router'
import tenantRoutes from '@/modules/tenants/router'
import settingRoutes from '@/modules/settings/router'
import paymentMethodRoutes from '@/modules/paymentMethods/router'
import collectionRouteRoutes from '@/modules/collectionRoutes/router'
import clientRoutes from '@/modules/clients/router'
import loanRoutes from '@/modules/loans/router'
import paymentRoutes from '@/modules/payments/router'
import syncRoutes from '@/modules/sync/router'
import expenseRoutes from '@/modules/expenses/router'
import cashSessionRoutes from '@/modules/cashSessions/router'
import auditRoutes from '@/modules/audit/router'
import legalRoutes from '@/modules/legal/router'
import { useAuthStore } from '@/modules/auth/store'
import { validatePermissions } from '@/plugins/permissions'

const notFound = { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue'), meta: { title: 'No encontrado' } }

const router = createRouter({
  history: createWebHistory(),
  routes: [...authRoutes, ...dashboardRoutes, ...userRoutes, ...roleRoutes, ...tenantRoutes, ...settingRoutes, ...paymentMethodRoutes, ...collectionRouteRoutes, ...clientRoutes, ...loanRoutes,
    ...paymentRoutes, ...syncRoutes, ...expenseRoutes, ...cashSessionRoutes, ...auditRoutes, ...legalRoutes, notFound],
  scrollBehavior: (_to, _from, saved) => saved ?? { top: 0 },
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)
  const guestOnly = to.matched.some((record) => record.meta.guestOnly)
  if (requiresAuth && !auth.isAuthenticated) return { name: 'login', query: to.fullPath !== '/' ? { redirect: to.fullPath } : undefined }
  if (guestOnly && auth.isAuthenticated) return { name: 'dashboard' }
  if (to.matched.some((record) => record.meta.requiresTenant) && !auth.hasTenant) return { name: 'dashboard' }
  const permission = [...to.matched].reverse().find((record) => record.meta.permission)?.meta.permission
  if (permission && !validatePermissions(permission)) return { name: 'dashboard' }
  return true
})

router.afterEach((to) => {
  const title = to.meta.title
  document.title = title ? `${title} · Cobro Fácil` : 'Cobro Fácil'
})

export { router }
