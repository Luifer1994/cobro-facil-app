export default [
  {
    path: '/payments/map',
    name: 'payments-map',
    component: () => import('@/modules/payments/views/PaymentMapView.vue'),
    meta: { requiresAuth: true, requiresTenant: true, offline: true, title: 'Mi ruta en el mapa', permission: 'payments-create' },
  },
  {
    path: '/payments',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, requiresTenant: true, offline: true, title: 'Cobros' },
    children: [
      { path: '', name: 'payments-day', component: () => import('@/modules/payments/views/PaymentDayView.vue'), meta: { title: 'Cobrar hoy', permission: 'payments-create' } },
      { path: 'list', name: 'payments-list', component: () => import('@/modules/payments/views/PaymentListView.vue'), meta: { title: 'Pagos', permission: 'payments-list' } },
      { path: 'collect/:loanId', name: 'payments-collect', component: () => import('@/modules/payments/views/PaymentFormView.vue'), meta: { title: 'Registrar pago', permission: 'payments-create', back: { name: 'payments-day' } } },
      { path: ':id/receipt', name: 'payments-receipt', component: () => import('@/modules/payments/views/PaymentReceiptView.vue'), meta: { title: 'Recibo', permission: ['payments-list', 'payments-create'], back: { name: 'payments-day' } } },
    ],
  },
]
