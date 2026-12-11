export default [
  {
    path: '/settlement',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, requiresTenant: true, title: 'Liquidación' },
    children: [
      { path: '', name: 'settlement', component: () => import('@/modules/cashSessions/views/CashBoardView.vue'), meta: { title: 'Liquidación', permission: 'cash-settle' } },
      { path: ':id', name: 'settlement-show', component: () => import('@/modules/cashSessions/views/CashSessionView.vue'), meta: { title: 'Liquidar', permission: 'cash-settle', back: { name: 'settlement' } } },
    ],
  },
]
