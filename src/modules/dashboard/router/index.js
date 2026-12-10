export default [
  {
    path: '/',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, offline: true },
    children: [
      { path: '', name: 'dashboard', component: () => import('@/modules/dashboard/views/DashboardView.vue'), meta: { title: 'Inicio', permission: 'dashboard-view' } },
    ],
  },
]
