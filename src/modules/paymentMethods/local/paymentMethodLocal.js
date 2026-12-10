/** Medios de pago activos de la copia local, en el orden del negocio (efectivo primero si no hay orden). */
export async function readActivePaymentMethods(db) {
  const rows = await db.payment_methods.toArray()
  return rows
    .filter((method) => method.is_active)
    .sort((a, b) => (a.sort ?? (a.is_system ? -1 : 99)) - (b.sort ?? (b.is_system ? -1 : 99)) || a.name.localeCompare(b.name))
    .map(({ id, name, is_system, logo_url, qr_url, account_number, account_holder, require_proof }) => ({ id, name, is_system, logo_url, qr_url, account_number, account_holder, require_proof }))
}
