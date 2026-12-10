export default [
  {
    path: '/users',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, title: 'Usuarios' },
    children: [
      { path: '', name: 'users-list', component: () => import('@/modules/users/views/UserListView.vue'), meta: { title: 'Usuarios', permission: 'users-list' } },
      { path: 'create', name: 'users-create', component: () => import('@/modules/users/views/UserFormView.vue'), meta: { title: 'Nuevo usuario', permission: 'users-create', back: { name: 'users-list' } } },
      { path: ':id', name: 'users-edit', component: () => import('@/modules/users/views/UserFormView.vue'), meta: { title: 'Editar usuario', permission: 'users-update', back: { name: 'users-list' } } },
    ],
  },
]
