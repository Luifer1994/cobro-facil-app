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
import { MENU } from '@/config/navigation'

// Quien no tiene ningún módulo (rol sin permisos todavía): lo dice en vez de dejar la pantalla en blanco.
const noAccess = {
  path: '/no-access',
  component: () => import('@/layout/shells/AppLayout.vue'),
  meta: { requiresAuth: true, offline: true },
  children: [{ path: '', name: 'no-access', component: () => import('@/views/NoAccessView.vue'), meta: { title: 'Sin permisos' } }],
}
const notFound = { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue'), meta: { title: 'No encontrado' } }

const router = createRouter({
  history: createWebHistory(),
  routes: [...authRoutes, ...dashboardRoutes, ...userRoutes, ...roleRoutes, ...tenantRoutes, ...settingRoutes, ...paymentMethodRoutes, ...collectionRouteRoutes, ...clientRoutes, ...loanRoutes,
    ...paymentRoutes, ...syncRoutes, ...expenseRoutes, ...cashSessionRoutes, ...auditRoutes, ...legalRoutes, noAccess, notFound],
  scrollBehavior: (_to, _from, saved) => saved ?? { top: 0 },
})

/** A dónde va quien no puede ver lo que pidió: el inicio o, si su rol no lo tiene, el primer módulo que sí. */
const homeFor = (auth) => ({
  name: MENU.find((item) => (!item.requiresTenant || auth.hasTenant) && (!item.centralOnly || !auth.hasTenant) && validatePermissions(item.permission))?.to ?? 'no-access',
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)
  const guestOnly = to.matched.some((record) => record.meta.guestOnly)
  if (requiresAuth && !auth.isAuthenticated) return { name: 'login', query: to.fullPath !== '/' ? { redirect: to.fullPath } : undefined }
  if (guestOnly && auth.isAuthenticated) return homeFor(auth)
  if (to.matched.some((record) => record.meta.requiresTenant) && !auth.hasTenant) return homeFor(auth)
  const permission = [...to.matched].reverse().find((record) => record.meta.permission)?.meta.permission
  if (permission && !validatePermissions(permission)) return homeFor(auth)
  if (to.name === 'no-access' && homeFor(auth).name !== 'no-access') return homeFor(auth)
  return true
})

router.afterEach((to) => {
  const title = to.meta.title
  document.title = title ? `${title} · Cobro Fácil` : 'Cobro Fácil'
})

export { router }
