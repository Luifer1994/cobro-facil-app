// Navegación del panel. Un ítem se ve si su ruta existe y el usuario tiene el permiso (nunca por rol).
// Íconos Solar (Linear). El dock del celular muestra los primeros visibles (3 con el botón flotante de DOCK_ACTIONS, 4 sin él) y "Más" con el resto; `group` arma los títulos de la barra de escritorio.
// `requiresTenant`: solo dentro de un negocio · `centralOnly`: solo en el panel central.
// `hideWith`: se oculta si el usuario tiene ese permiso (atajo que sobra) · `offline`: funciona sin señal (lee la base del celular). Sin señal, los demás se ven atenuados con "Necesita señal".
// Orden por el camino de la plata: se presta (Créditos), se cobra (Cobrar), queda el registro (Pagos); luego la cartera,
// las rutas y la caja.
export const MENU = [
  { label: 'Inicio', icon: 'icon-[solar--widget-5-linear]', to: 'dashboard', offline: true, permission: 'dashboard-view', group: 'General' },
  { label: 'Créditos', icon: 'icon-[solar--hand-money-linear]', to: 'loans-list', offline: true, permission: 'loans-list', requiresTenant: true, group: 'Cobro' },
  { label: 'Cobrar', icon: 'icon-[solar--wallet-money-linear]', to: 'payments-day', offline: true, permission: 'payments-create', requiresTenant: true, group: 'Cobro' },
  { label: 'Pagos', icon: 'icon-[solar--bill-list-linear]', to: 'payments-list', offline: true, permission: 'payments-list', requiresTenant: true, group: 'Cobro' },
  { label: 'Clientes', icon: 'icon-[solar--users-group-rounded-linear]', to: 'clients-list', offline: true, permission: 'clients-list', requiresTenant: true, group: 'Cobro' },
  { label: 'En vivo', icon: 'icon-[solar--map-point-wave-linear]', to: 'routes-live', permission: 'routes-live', requiresTenant: true, group: 'Rutas' },
  { label: 'Rutas', icon: 'icon-[solar--route-linear]', to: 'routes-list', permission: 'routes-list', requiresTenant: true, group: 'Rutas' },
  { label: 'Mi caja', icon: 'icon-[solar--safe-square-linear]', to: 'cash-mine', offline: true, permission: 'cash-own', requiresTenant: true, group: 'Caja' },
  { label: 'Mis cuentas', icon: 'icon-[solar--card-2-linear]', to: 'my-accounts', offline: true, permission: 'cash-own', requiresTenant: true, group: 'Caja' },
  { label: 'Liquidación', icon: 'icon-[solar--calculator-linear]', to: 'settlement', permission: 'cash-settle', requiresTenant: true, group: 'Caja' },
  { label: 'Gastos', icon: 'icon-[solar--gas-station-linear]', to: 'expenses-list', offline: true, permission: 'expenses-list', requiresTenant: true, group: 'Caja' },
  { label: 'Registrar gasto', icon: 'icon-[solar--gas-station-linear]', to: 'expenses-create', offline: true, permission: 'expenses-create', requiresTenant: true, group: 'Caja', hideWith: 'expenses-list' },
  { label: 'Negocios', icon: 'icon-[solar--shop-2-linear]', to: 'tenants-list', permission: 'tenants-list', centralOnly: true, group: 'Plataforma' },
  { label: 'Medios de pago', icon: 'icon-[solar--card-2-linear]', to: 'payment-methods-list', permission: 'payment-methods-list', requiresTenant: true, group: 'Ajustes' },
  { label: 'Usuarios', icon: 'icon-[solar--shield-user-linear]', to: 'users-list', permission: 'users-list', group: 'Ajustes' },
  { label: 'Roles', icon: 'icon-[solar--shield-check-linear]', to: 'roles-list', permission: 'roles-list', group: 'Ajustes' },
  { label: 'Configuración', icon: 'icon-[solar--settings-linear]', to: 'settings', permission: 'settings-show', requiresTenant: true, group: 'Ajustes' },
  { label: 'Bitácora', icon: 'icon-[solar--history-linear]', to: 'audit-list', permission: 'audit-list', group: 'Ajustes' },
]

// Botón flotante del dock: la primera acción que el usuario pueda hacer (por permiso, nunca por rol). Quien cobra ve
// "Cobrar"; quien solo presta, "Nuevo crédito". Su destino no se repite como acceso del dock (sigue en "Más").
export const DOCK_ACTIONS = [
  { label: 'Cobrar', icon: 'icon-[solar--wallet-money-linear]', to: 'payments-day', permission: 'payments-create' },
  { label: 'Nuevo crédito', icon: 'icon-[solar--add-square-linear]', to: 'loans-create', permission: 'loans-create' },
]
