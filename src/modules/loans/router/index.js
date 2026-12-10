export default [
  {
    path: '/loans',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, requiresTenant: true, title: 'Créditos' },
    children: [
      { path: '', name: 'loans-list', component: () => import('@/modules/loans/views/LoanListView.vue'), meta: { title: 'Créditos', permission: 'loans-list' } },
      { path: 'create', name: 'loans-create', component: () => import('@/modules/loans/views/LoanFormView.vue'), meta: { title: 'Nuevo crédito', permission: 'loans-create', back: { name: 'loans-list' } } },
      { path: 'create/client', name: 'loans-client-create', component: () => import('@/modules/clients/views/ClientFormView.vue'), meta: { title: 'Registrar cliente', permission: ['clients-create', 'loans-create'], back: { name: 'loans-create' }, forLoan: true } },
      { path: ':id', name: 'loans-show', component: () => import('@/modules/loans/views/LoanDetailView.vue'), meta: { title: 'Detalle del crédito', permission: 'loans-show', back: { name: 'loans-list' } } },
      { path: ':id/renew', name: 'loans-renew', component: () => import('@/modules/loans/views/LoanRenewView.vue'), meta: { title: 'Renovar crédito', permission: 'loans-renew', back: { name: 'loans-list' } } },
    ],
  },
]
