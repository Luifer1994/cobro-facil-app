// Navegación del panel. Un ítem se ve si su ruta existe y el usuario tiene el permiso (nunca por rol).
// Íconos Solar (Linear). El dock del celular muestra los primeros 5 visibles; `group` arma los títulos de la barra de escritorio.
export const MENU = [
  { label: 'Inicio', icon: 'icon-[solar--widget-5-linear]', to: 'dashboard', permission: 'dashboard-view', group: 'General' },
  { label: 'Negocios', icon: 'icon-[solar--shop-2-linear]', to: 'tenants-list', permission: 'tenants-list', centralOnly: true, group: 'Plataforma' },
  { label: 'Usuarios', icon: 'icon-[solar--shield-user-linear]', to: 'users-list', permission: 'users-list', requiresTenant: true, group: 'Ajustes' },
  { label: 'Roles', icon: 'icon-[solar--shield-check-linear]', to: 'roles-list', permission: 'roles-list', requiresTenant: true, group: 'Ajustes' },
  { label: 'Diseño', icon: 'icon-[solar--palette-linear]', to: 'design-system', devOnly: true, group: 'Herramientas' },
]
