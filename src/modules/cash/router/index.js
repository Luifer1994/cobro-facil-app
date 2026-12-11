export default [
  {
    path: '/cash',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, requiresTenant: true, offline: true, title: 'Mi caja' },
    children: [
      { path: '', name: 'cash-day', component: () => import('@/modules/cash/views/CashDayView.vue'), meta: { title: 'Mi caja', permission: 'payments-create' } },
    ],
  },
]
