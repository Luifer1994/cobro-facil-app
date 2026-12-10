export default [
  {
    path: '/expenses',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, requiresTenant: true, offline: true, title: 'Gastos' },
    children: [
      { path: '', name: 'expenses-list', component: () => import('@/modules/expenses/views/ExpenseListView.vue'), meta: { title: 'Gastos', permission: 'expenses-list' } },
      { path: 'create', name: 'expenses-create', component: () => import('@/modules/expenses/views/ExpenseFormView.vue'), meta: { title: 'Registrar gasto', permission: 'expenses-create', back: { name: 'payments-day' } } },
    ],
  },
]
