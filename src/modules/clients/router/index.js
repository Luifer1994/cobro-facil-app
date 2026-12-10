export default [
  {
    path: '/clients',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, requiresTenant: true, offline: true, title: 'Clientes' },
    children: [
      { path: '', name: 'clients-list', component: () => import('@/modules/clients/views/ClientListView.vue'), meta: { title: 'Clientes', permission: 'clients-list' } },
      { path: 'create', name: 'clients-create', component: () => import('@/modules/clients/views/ClientFormView.vue'), meta: { title: 'Nuevo cliente', permission: 'clients-create', back: { name: 'clients-list' } } },
      { path: ':id', name: 'clients-show', component: () => import('@/modules/clients/views/ClientDetailView.vue'), meta: { title: 'Ficha del cliente', permission: 'clients-show', back: { name: 'clients-list' } } },
      { path: ':id/edit', name: 'clients-edit', component: () => import('@/modules/clients/views/ClientFormView.vue'), meta: { title: 'Editar cliente', permission: 'clients-update', back: { name: 'clients-list' } } },
    ],
  },
]
