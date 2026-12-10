export const MENU = [
  { label: 'Inicio', to: { name: 'dashboard' }, icon: 'pi pi-home', permission: 'dashboard-view' },
  { label: 'Usuarios', to: { name: 'users-list' }, icon: 'pi pi-users', permission: 'users-list', requiresTenant: true },
  { label: 'Roles', to: { name: 'roles-list' }, icon: 'pi pi-shield', permission: 'roles-list', requiresTenant: true },
]
