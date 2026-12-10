export default [
  {
    path: '/sync',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, requiresTenant: true, offline: true, title: 'Sincronización' },
    children: [
      { path: '', name: 'sync', component: () => import('@/modules/sync/views/SyncStatusView.vue'), meta: { title: 'Sincronización' } },
    ],
  },
]
