/**
 * Quién sincroniza: quien tenga alguna pantalla que funciona sin señal (los mismos de SyncScope::PERMISSIONS en el API).
 * A los demás (p. ej. quien solo maneja usuarios) no se les baja nada.
 */
export const SYNC_PERMISSIONS = [
  'payments-create', 'payments-list', 'loans-list', 'loans-create', 'loans-renew',
  'clients-list', 'clients-create', 'expenses-list', 'expenses-create', 'cash-own',
]
