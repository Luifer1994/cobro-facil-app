import { computed } from 'vue'
import { useAuthStore } from '@/modules/auth/store'
import { useGetUsersCount } from '@/modules/users/composables'
import { useGetRolesCount } from '@/modules/rolesAndPermissions/composables'
import { useGetTenantsCount } from '@/modules/tenants/composables'
import { useGetBusinessDashboard, useGetCollectorDay } from '@/modules/dashboard/composables/queries'
import { ALERT_TONES, PORTFOLIO_STATES } from '@/modules/dashboard/constants'
import { useCurrentPosition } from '@/composables/device'
import { useSyncStatus } from '@/sync/composables'
import { validatePermissions } from '@/plugins/permissions'
import { greetingFor } from '@/lib/utils'
import { distance, longDate, money, moneyShort, number, relative } from '@/lib/format'

const STATE_NOTE = { mora: 'En mora', atrasado: 'Atrasado', 'al-dia': 'Cuota de hoy' }
const pct = (value, goal) => (goal ? Math.min(100, Math.round((value / goal) * 100)) : 0)

/**
 * El inicio, armado por permisos (nunca por rol):
 * - quien cobra en sus rutas (sin routes-all-access) ve su día (docs/design-system: hoy), calculado en el celular: funciona sin señal;
 * - quien tiene dashboard-business (Administrador, Supervisor) ve el panel del negocio (docs/design-system: panel), del API;
 * - el panel central de la plataforma (negocios, usuarios, roles) cuando no está dentro de un negocio.
 */
export const useDashboard = () => {
  const auth = useAuthStore()
  const inTenant = computed(() => auth.hasTenant)
  const sync = useSyncStatus()

  // --- Plataforma (fuera de un negocio) ---
  const canListUsers = computed(() => !inTenant.value && validatePermissions('users-list'))
  const canListRoles = computed(() => !inTenant.value && validatePermissions('roles-list'))
  const canListTenants = computed(() => !inTenant.value && validatePermissions('tenants-list'))
  const users = useGetUsersCount(canListUsers)
  const roles = useGetRolesCount(canListRoles)
  const tenants = useGetTenantsCount(canListTenants)
  const activeTenants = useGetTenantsCount(canListTenants, true)
  const countValue = (query) => (query.isLoading.value ? '…' : number(query.total.value))

  // --- Cobrador ---
  // Quien cobra en sus rutas asignadas. Con todas las rutas (dueño, administrador) el inicio es el panel del negocio.
  const collects = computed(() => inTenant.value && !!auth.activeRouteId && validatePermissions('payments-create') && !validatePermissions('routes-all-access'))
  const { position, denied } = useCurrentPosition()
  const here = computed(() => (position.value && !denied.value ? position.value : null))
  const { collectorDay } = useGetCollectorDay(here, computed(() => auth.user?.id))

  // --- Negocio ---
  const seesBusiness = computed(() => inTenant.value && validatePermissions('dashboard-business'))
  const { business, isLoading: loadingBusiness } = useGetBusinessDashboard(seesBusiness)

  const firstName = computed(() => (auth.user?.name || '').split(' ')[0])

  return {
    greeting: computed(() => `${greetingFor()}, ${firstName.value}`),
    today: longDate(),
    subtitle: computed(() => {
      if (!inTenant.value) return 'Panel de la plataforma. Aquí registras los negocios y manejas a tu equipo.'
      if (collects.value) return auth.activeRoute?.name ? `Ruta ${auth.activeRoute.name}: a quién cobrar y cómo vas.` : 'A quién cobrar y cómo vas.'
      return 'Así va el día del negocio.'
    }),
    roleLabel: computed(() => auth.roles?.[0] ?? 'Sin rol'),

    platformStats: computed(() => [
      canListTenants.value && { key: 'tenants', label: 'Negocios', value: countValue(tenants), icon: 'icon-[solar--shop-2-linear]', tone: 'primary' },
      canListTenants.value && { key: 'active-tenants', label: 'Activos', value: countValue(activeTenants), icon: 'icon-[solar--check-circle-linear]', tone: 'card' },
      canListUsers.value && { key: 'users', label: 'Usuarios', value: countValue(users), icon: 'icon-[solar--users-group-rounded-linear]', tone: 'primary' },
      canListRoles.value && { key: 'roles', label: 'Roles', value: countValue(roles), icon: 'icon-[solar--shield-check-linear]', tone: 'card' },
    ].filter(Boolean)),
    shortcuts: computed(() => (inTenant.value ? [] : [
      validatePermissions('tenants-create') && { key: 'new-tenant', to: { name: 'tenants-create' }, icon: 'icon-[solar--shop-2-linear]', title: 'Registrar un negocio', subtitle: 'Crea su base de datos y el acceso del dueño.' },
      canListTenants.value && { key: 'tenants', to: { name: 'tenants-list' }, icon: 'icon-[solar--buildings-2-linear]', title: 'Ver negocios', subtitle: 'Cuáles están activos y cuáles suspendidos.' },
      validatePermissions('users-create') && { key: 'new-user', to: { name: 'users-create' }, icon: 'icon-[solar--user-plus-rounded-linear]', title: 'Crear un usuario', subtitle: 'Dale acceso y asígnale un rol.' },
      canListUsers.value && { key: 'users', to: { name: 'users-list' }, icon: 'icon-[solar--users-group-rounded-linear]', title: 'Ver usuarios', subtitle: 'Quién tiene acceso y con qué rol.' },
    ].filter(Boolean))),

    collector: computed(() => {
      const day = collectorDay.value
      if (!collects.value || !day) return null
      const goal = day.summary.collected + day.summary.pending
      return {
        hero: {
          value: day.summary.collected,
          goal,
          note: `de ${money(goal)} · ${day.summary.visited} de ${day.summary.visits} visitas`,
          percent: `${pct(day.summary.collected, goal)} %`,
          split: [
            day.base !== null ? { label: 'Base', value: day.base } : { label: 'Por cobrar', value: day.summary.pending },
            { label: 'Presté', value: day.lent },
            { label: 'Gastos', value: day.expenses },
          ],
        },
        mapTo: { name: 'payments-map' },
        expenseTo: validatePermissions('expenses-create') ? { name: 'expenses-create' } : null,
        allTo: { name: 'payments-day' },
        sortNote: here.value ? 'Ordenado por cercanía desde donde estás' : 'Sin GPS: primero los de mora',
        next: day.next.map((item, index) => ({
          id: item.loan_id,
          number: index + 1,
          name: item.client.name,
          photo: item.client.photo_url,
          detail: [item.client.neighborhood, item.distance_meters !== null && distance(item.distance_meters)].filter(Boolean).join(' · ') || item.code,
          amount: money(item.to_collect_today),
          badge: item.overdue_count > 0 ? { label: item.overdue_count === 1 ? 'Doble' : `${item.overdue_count + 1} cuotas`, tone: item.state === 'mora' ? 'danger' : 'warning' } : { label: STATE_NOTE['al-dia'], tone: 'neutral' },
          to: { name: 'payments-collect', params: { loanId: item.loan_id } },
        })),
        done: day.pendingCount === 0 && day.summary.visits > 0,
      }
    }),

    syncCard: computed(() => (collects.value
      ? {
          title: sync.offline.value ? 'Trabajando sin señal' : sync.review.value ? `${sync.review.value} para revisar` : sync.pending.value ? `${sync.pending.value} por subir` : 'Todo sincronizado',
          text: `${sync.lastSyncAt.value ? `Último envío ${relative(sync.lastSyncAt.value)}` : 'Aún sin sincronizar'} · ${sync.pending.value} pendientes`,
          tone: sync.review.value ? 'danger' : sync.offline.value || sync.pending.value ? 'warning' : 'success',
          to: { name: 'sync' },
        }
      : null)),

    business: computed(() => {
      const data = business.value
      if (!seesBusiness.value) return null
      if (!data) return { loading: loadingBusiness.value, offline: sync.offline.value }
      const today = data.today
      const portfolio = data.portfolio
      return {
        loading: false,
        offline: sync.offline.value,
        hero: today && {
          value: today.collected,
          goal: today.goal,
          note: `de una meta de ${money(today.goal)} · ${today.visited} de ${today.visits} visitas`,
          percent: `${pct(today.collected, today.goal)} %`,
          split: [
            { label: 'Falta por cobrar', value: today.pending },
            today.loaned && { label: 'Prestado hoy', value: today.loaned.amount },
            today.expenses !== null && { label: 'Gastos de ruta', value: today.expenses },
          ].filter(Boolean),
        },
        kpis: [
          portfolio && { key: 'street', label: 'En la calle', value: moneyShort(portfolio.in_street), icon: 'icon-[solar--hand-money-linear]', note: `${number(portfolio.active_loans)} créditos activos` },
          portfolio && { key: 'clients', label: 'Clientes activos', value: number(portfolio.active_clients), icon: 'icon-[solar--users-group-rounded-linear]' },
          portfolio && { key: 'mora', label: 'En mora', value: number(portfolio.mora_count), icon: 'icon-[solar--danger-triangle-linear]', note: `${money(portfolio.mora_overdue)} sin pagar` },
          data.month && { key: 'profit', label: 'Utilidad del mes', value: moneyShort(data.month.profit), icon: 'icon-[solar--money-bag-linear]', trend: data.month.trend ?? undefined, note: 'vs. el mes pasado' },
        ].filter(Boolean),
        daily: (data.daily ?? []).map((row) => ({ label: row.date.slice(8), value: row.amount, current: row.today })),
        portfolioChart: portfolio && PORTFOLIO_STATES.map((state) => ({ label: state.label, value: portfolio.states[state.key].amount, count: portfolio.states[state.key].count, color: state.token })),
        portfolioTotal: portfolio ? moneyShort(portfolio.in_street) : '',
        routes: (data.by_route ?? []).map((route) => ({ id: route.id, label: route.name, value: route.collected, goal: route.goal, color: `--route-${route.color ?? 'emerald'}` })),
        collectors: (data.collectors ?? []).map((collector) => ({
          ...collector,
          detail: `${collector.route} · ${collector.offline ? `sin señal ${relative(collector.seen_at)}` : collector.seen_at ? `visto ${relative(collector.seen_at)}` : 'sin ubicación hoy'}`,
          amount: money(collector.collected),
          visits: `${collector.visited} cobros`,
        })),
        liveCount: (data.collectors ?? []).filter((collector) => collector.position && !collector.offline).length,
        alerts: (data.alerts ?? []).map((alert, index) => ({ key: `${alert.kind}-${index}`, ...alert, ...(ALERT_TONES[alert.kind] ?? ALERT_TONES.offline), to: alert.to ? { name: alert.to } : null })),
        newLoanTo: validatePermissions('loans-create') ? { name: 'loans-create' } : null,
        liveTo: validatePermissions('routes-live') ? { name: 'routes-live' } : null,
      }
    }),
  }
}
