export default [
  {
    path: '/settings',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, requiresTenant: true, title: 'Configuración' },
    children: [
      { path: '', name: 'settings', component: () => import('@/modules/settings/views/SettingsView.vue'), meta: { title: 'Configuración', permission: 'settings-show' } },
    ],
  },
]
