// Dos secciones del menú, dos rutas padre: "Cobrar" (/collect, el trabajo del día en la calle) y "Pagos" (/payments,
// el historial). Si compartieran el padre, el menú marcaría las dos a la vez.
export default [
  {
    path: '/collect/map',
    name: 'payments-map',
    component: () => import('@/modules/payments/views/PaymentMapView.vue'),
    meta: { requiresAuth: true, requiresTenant: true, offline: true, title: 'Mi ruta en el mapa', permission: 'payments-create' },
  },
  {
    path: '/collect',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, requiresTenant: true, offline: true, title: 'Cobrar' },
    children: [
      { path: '', name: 'payments-day', component: () => import('@/modules/payments/views/PaymentDayView.vue'), meta: { title: 'Cobrar hoy', permission: 'payments-create' } },
      { path: ':loanId', name: 'payments-collect', component: () => import('@/modules/payments/views/PaymentFormView.vue'), meta: { title: 'Registrar pago', permission: 'payments-create', back: { name: 'payments-day' } } },
    ],
  },
  {
    path: '/payments',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, requiresTenant: true, offline: true, title: 'Pagos' },
    children: [
      { path: '', name: 'payments-list', component: () => import('@/modules/payments/views/PaymentListView.vue'), meta: { title: 'Pagos', permission: 'payments-list' } },
      { path: ':id/receipt', name: 'payments-receipt', component: () => import('@/modules/payments/views/PaymentReceiptView.vue'), meta: { title: 'Recibo', permission: ['payments-list', 'payments-create'], back: { name: 'payments-day' } } },
    ],
  },
]
