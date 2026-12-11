// La bitácora: solo con señal (sin `offline`) y solo para quien tiene audit-list (super admin y Administrador).
export default [
  {
    path: '/audit',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, title: 'Bitácora' },
    children: [
      { path: '', name: 'audit-list', component: () => import('@/modules/audit/views/AuditLogView.vue'), meta: { title: 'Bitácora', permission: 'audit-list' } },
    ],
  },
]
