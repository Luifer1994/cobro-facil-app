import Dexie from 'dexie'

/**
 * La base del celular. Las tablas de datos son una copia de lo que baja del servidor (mismos campos que el API); la
 * bandeja (`outbox`) guarda lo que el cobrador hizo y todavía no confirma el servidor. Al leer, lo pendiente se
 * proyecta encima de la copia: si el servidor rechaza algo, basta con sacarlo de la bandeja.
 * Para cambiar el esquema se agrega una versión nueva (db.version(n + 1)), nunca se edita una vieja.
 */
export const DATA_TABLES = [
  'clients', 'loans', 'payments', 'visits', 'expenses', 'expense_categories', 'payment_methods', 'settings', 'routes', 'holidays', 'visit_notes', 'cash_sessions',
]

export const createCobroDb = (name) => {
  const db = new Dexie(name)
  db.version(1).stores({
    clients: 'id, document_number, sync_version',
    loans: 'id, client_id, status, sync_version',
    payments: 'id, loan_id, client_id, recorded_at, sync_version',
    visits: 'id, loan_id, recorded_at, sync_version',
    expenses: 'id, recorded_at, expense_category_id, sync_version',
    expense_categories: 'id',
    payment_methods: 'id',
    settings: 'id',
    routes: 'id',
    holidays: 'date',
    outbox: 'id, status, entity_id, type',
    files: 'id, command_id',
    positions: 'id, recorded_at',
    meta: 'key',
  })
  // v2: notas rápidas del "no pagó".
  db.version(2).stores({ visit_notes: 'id' })
  // v3: la caja del cobrador (su base), que baja con la sincronización.
  db.version(3).stores({ cash_sessions: 'id, status' })
  return db
}
