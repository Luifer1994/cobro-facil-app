/**
 * Medios de pago de la copia local. Tres clases (`kind`): el efectivo (cash), los del negocio (business: el cliente le
 * paga directo al negocio; `user_ids` limita a quiénes se les muestra, vacío = a todos) y las cuentas personales
 * (personal, con `owner_id`: p. ej. el Nequi de Jhon; su saldo es parte de la caja de su dueño).
 */
const kindOf = (method) => method.kind ?? (method.is_system ? 'cash' : method.owner_id ? 'personal' : 'business')

/** Medios de pago activos, en el orden del negocio (efectivo primero si no hay orden). */
export async function readActivePaymentMethods(db) {
  const rows = await db.payment_methods.toArray()
  return rows
    .filter((method) => method.is_active)
    .sort((a, b) => (a.sort ?? (a.is_system ? -1 : 99)) - (b.sort ?? (b.is_system ? -1 : 99)) || a.name.localeCompare(b.name))
    .map(({ id, name, is_system, owner_id, owner, user_ids, logo_url, qr_url, account_number, account_holder, require_proof, kind }) => ({
      id, name, is_system, owner_id: owner_id ?? null, owner: owner ?? null, user_ids: user_ids ?? [], logo_url, qr_url, account_number, account_holder, require_proof,
      kind: kindOf({ kind, is_system, owner_id }),
    }))
}

/** ¿La plata de este medio queda en manos de `userId`? (el efectivo o su cuenta personal). */
export const heldBy = (method, userId) => !!method && (method.is_system || (!!userId && method.owner_id === userId))

/**
 * Los que puede usar `userId`. Para cobrar (`collect`): efectivo, sus cuentas y los del negocio sin personas asignadas o
 * asignados a él. Para prestar o gastar (`spend`): lo que tiene en sus manos; quien maneja la plata del negocio
 * (`business`, p. ej. el administrador) también las cuentas del negocio. Igual que PaymentMethodRepository::usableBy.
 */
export function usableMethods(methods, { userId, purpose = 'collect', business = false }) {
  return methods.filter((method) => {
    if (heldBy(method, userId)) return true
    if (method.owner_id) return false
    if (purpose === 'collect') return !(method.user_ids?.length) || method.user_ids.includes(userId)
    return business
  })
}

/** Medios activos que `userId` puede usar (ver usableMethods). */
export async function readUsableMethods(db, options) {
  return usableMethods(await readActivePaymentMethods(db), options)
}

/** Las cuentas personales de `userId` (activas e inactivas), por nombre. */
export async function readOwnAccounts(db, userId) {
  if (!userId) return []
  const rows = await db.payment_methods.toArray()
  return rows.filter((method) => method.owner_id === userId).sort((a, b) => a.name.localeCompare(b.name))
}
