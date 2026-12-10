export default [
  {
    path: '/design-system',
    component: () => import('@/layout/shells/AppLayout.vue'),
    meta: { requiresAuth: true, title: 'Sistema de diseño' },
    children: [
      { path: '', name: 'design-system', component: () => import('@/modules/designSystem/views/DesignSystemView.vue'), meta: { title: 'Sistema de diseño' } },
    ],
  },
]
