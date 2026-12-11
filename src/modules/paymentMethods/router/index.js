export default [
  {
    path: '/my-accounts',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, requiresTenant: true, offline: true, title: 'Mis cuentas' },
    children: [
      { path: '', name: 'my-accounts', component: () => import('@/modules/paymentMethods/views/MyAccountsView.vue'), meta: { title: 'Mis cuentas', permission: 'cash-own' } },
    ],
  },
  {
    path: '/payment-methods',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, requiresTenant: true, title: 'Medios de pago' },
    children: [
      { path: '', name: 'payment-methods-list', component: () => import('@/modules/paymentMethods/views/PaymentMethodListView.vue'), meta: { title: 'Medios de pago', permission: 'payment-methods-list' } },
      { path: 'create', name: 'payment-methods-create', component: () => import('@/modules/paymentMethods/views/PaymentMethodFormView.vue'), meta: { title: 'Agregar medio de pago', permission: 'payment-methods-create', back: { name: 'payment-methods-list' } } },
      { path: ':id', name: 'payment-methods-edit', component: () => import('@/modules/paymentMethods/views/PaymentMethodFormView.vue'), meta: { title: 'Editar medio de pago', permission: 'payment-methods-update', back: { name: 'payment-methods-list' } } },
    ],
  },
]
