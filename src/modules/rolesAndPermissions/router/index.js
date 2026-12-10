export default [
  {
    path: '/roles',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, title: 'Roles' },
    children: [
      { path: '', name: 'roles-list', component: () => import('@/modules/rolesAndPermissions/views/RoleListView.vue'), meta: { title: 'Roles', permission: 'roles-list' } },
      { path: 'create', name: 'roles-create', component: () => import('@/modules/rolesAndPermissions/views/RoleFormView.vue'), meta: { title: 'Nuevo rol', permission: 'roles-create', back: { name: 'roles-list' } } },
      { path: ':id', name: 'roles-edit', component: () => import('@/modules/rolesAndPermissions/views/RoleFormView.vue'), meta: { title: 'Editar rol', permission: 'roles-update', back: { name: 'roles-list' } } },
    ],
  },
]
