export default [
  {
    path: '/login',
    component: () => import('@/layout/shells/AuthLayout.vue'),
    meta: { guestOnly: true },
    children: [
      { path: '', name: 'login', component: () => import('@/modules/auth/views/LoginView.vue'), meta: { title: 'Iniciar sesión' } },
    ],
  },
]
