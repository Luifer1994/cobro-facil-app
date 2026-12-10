export default [
  {
    path: '/routes',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, requiresTenant: true, title: 'Rutas' },
    children: [
      { path: '', name: 'routes-list', component: () => import('@/modules/collectionRoutes/views/CollectionRouteListView.vue'), meta: { title: 'Rutas', permission: 'routes-list' } },
      { path: 'create', name: 'routes-create', component: () => import('@/modules/collectionRoutes/views/CollectionRouteFormView.vue'), meta: { title: 'Nueva ruta', permission: 'routes-create', back: { name: 'routes-list' } } },
      { path: ':id', name: 'routes-edit', component: () => import('@/modules/collectionRoutes/views/CollectionRouteFormView.vue'), meta: { title: 'Editar ruta', permission: 'routes-update', back: { name: 'routes-list' } } },
    ],
  },
]
