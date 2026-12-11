export default [
  {
    path: '/settlement',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, requiresTenant: true, title: 'Liquidación' },
    children: [
      { path: '', name: 'settlement', component: () => import('@/modules/cashSessions/views/CashBoardView.vue'), meta: { title: 'Liquidación', permission: 'cash-settle' } },
      { path: 'history', name: 'settlement-history', component: () => import('@/modules/cashSessions/views/CashHistoryView.vue'), meta: { title: 'Historial de cajas', permission: 'cash-settle', back: { name: 'settlement' } } },
      { path: ':id', name: 'settlement-show', component: () => import('@/modules/cashSessions/views/CashSessionView.vue'), meta: { title: 'Liquidar', permission: 'cash-settle', back: { name: 'settlement' } } },
    ],
  },
  {
    path: '/my-box',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, requiresTenant: true, offline: true, title: 'Mi caja' },
    children: [
      { path: '', name: 'cash-mine', component: () => import('@/modules/cashSessions/views/MyBoxView.vue'), meta: { title: 'Mi caja', permission: 'cash-own' } },
    ],
  },
]
