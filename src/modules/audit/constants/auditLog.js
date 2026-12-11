/** Ícono y tono de cada movimiento según su acción (la categoría si no hay una propia). */
export const AUDIT_ACTION_STYLE = {
  'payment.created': { icon: 'icon-[solar--wallet-money-linear]', tone: 'success' },
  'payment.no_pay': { icon: 'icon-[solar--close-circle-linear]', tone: 'warning' },
  'payment.voided': { icon: 'icon-[solar--undo-left-round-linear]', tone: 'danger' },
  'loan.created': { icon: 'icon-[solar--hand-money-linear]', tone: 'accent' },
  'loan.requested': { icon: 'icon-[solar--hourglass-linear]', tone: 'warning' },
  'loan.renewed': { icon: 'icon-[solar--refresh-circle-linear]', tone: 'accent' },
  'loan.approved': { icon: 'icon-[solar--check-circle-linear]', tone: 'success' },
  'loan.rejected': { icon: 'icon-[solar--close-circle-linear]', tone: 'danger' },
  'expense.created': { icon: 'icon-[solar--gas-station-linear]', tone: 'neutral' },
  'expense.voided': { icon: 'icon-[solar--undo-left-round-linear]', tone: 'danger' },
  'client.created': { icon: 'icon-[solar--user-plus-rounded-linear]', tone: 'success' },
  'client.updated': { icon: 'icon-[solar--user-id-linear]', tone: 'neutral' },
  'client.located': { icon: 'icon-[solar--map-point-linear]', tone: 'neutral' },
  'client.blocked': { icon: 'icon-[solar--user-block-linear]', tone: 'danger' },
  'client.unblocked': { icon: 'icon-[solar--user-check-rounded-linear]', tone: 'success' },
  'cash.opened': { icon: 'icon-[solar--safe-square-linear]', tone: 'neutral' },
  'cash.top_up': { icon: 'icon-[solar--add-circle-linear]', tone: 'accent' },
  'cash.settled': { icon: 'icon-[solar--calculator-linear]', tone: 'success' },
  'sync.offline_pushed': { icon: 'icon-[solar--cloud-upload-linear]', tone: 'info' },
  'settings.updated': { icon: 'icon-[solar--settings-linear]', tone: 'warning' },
  'role.updated': { icon: 'icon-[solar--shield-check-linear]', tone: 'warning' },
  'user.access_changed': { icon: 'icon-[solar--shield-user-linear]', tone: 'warning' },
}

export const AUDIT_CATEGORY_STYLE = {
  payments: { icon: 'icon-[solar--wallet-money-linear]', tone: 'success' },
  loans: { icon: 'icon-[solar--hand-money-linear]', tone: 'accent' },
  voids: { icon: 'icon-[solar--undo-left-round-linear]', tone: 'danger' },
  clients: { icon: 'icon-[solar--users-group-rounded-linear]', tone: 'neutral' },
  expenses: { icon: 'icon-[solar--gas-station-linear]', tone: 'neutral' },
  cash: { icon: 'icon-[solar--safe-square-linear]', tone: 'neutral' },
  config: { icon: 'icon-[solar--settings-linear]', tone: 'warning' },
  users: { icon: 'icon-[solar--shield-user-linear]', tone: 'warning' },
  sync: { icon: 'icon-[solar--cloud-upload-linear]', tone: 'info' },
}

/** De dónde llegó (filtro "Origen"). */
export const AUDIT_VIA_OPTIONS = [
  { label: 'Todo origen', value: null },
  { label: 'Con señal', value: 'app' },
  { label: 'Hecho sin señal', value: 'sync' },
  { label: 'Automático', value: 'system' },
]

export const AUDIT_COLUMNS = [
  { field: 'when', header: 'Cuándo' },
  { field: 'what', header: 'Qué pasó' },
  { field: 'category', header: 'Tipo', hideMd: true },
  { field: 'origin', header: 'Origen', hideMd: true },
]

/** A qué pantalla lleva cada cosa de la bitácora (subject_type del API → ruta de la app). */
export const AUDIT_SUBJECT_ROUTES = {
  loans: { name: 'loans-show', permission: 'loans-show' },
  clients: { name: 'clients-show', permission: 'clients-show' },
  payments: { name: 'payments-receipt', permission: ['payments-list', 'payments-create'] },
  collection_routes: { name: 'routes-show', permission: 'routes-show' },
  users: { name: 'users-edit', permission: 'users-update' },
  payment_methods: { name: 'payment-methods-edit', permission: 'payment-methods-update' },
  tenants: { name: 'tenants-edit', permission: 'tenants-update' },
}
