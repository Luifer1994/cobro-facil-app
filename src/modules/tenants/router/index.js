export default [
  {
    path: '/tenants',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, title: 'Negocios' },
    children: [
      { path: '', name: 'tenants-list', component: () => import('@/modules/tenants/views/TenantListView.vue'), meta: { title: 'Negocios', permission: 'tenants-list' } },
      { path: 'create', name: 'tenants-create', component: () => import('@/modules/tenants/views/TenantFormView.vue'), meta: { title: 'Registrar negocio', permission: 'tenants-create', back: { name: 'tenants-list' } } },
      { path: ':id', name: 'tenants-edit', component: () => import('@/modules/tenants/views/TenantFormView.vue'), meta: { title: 'Editar negocio', permission: 'tenants-update', back: { name: 'tenants-list' } } },
    ],
  },
]
