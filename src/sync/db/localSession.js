import { markRaw, shallowRef } from 'vue'
import Dexie from 'dexie'
import { createCobroDb } from '@/sync/db/cobroDb'

/**
 * Una base por negocio y usuario (`cf_{negocio}_{usuario}`): dos personas en el mismo celular nunca ven lo del otro.
 * `localDb` es reactiva: las consultas se vuelven a armar cuando cambia la sesión.
 */
export const localDb = shallowRef(null)

export const localDbName = (tenantId, userId) => `cf_${tenantId}_${userId}`

export function openLocalDb(tenantId, userId) {
  const name = localDbName(tenantId, userId)
  if (localDb.value?.name === name) return localDb.value
  localDb.value?.close()
  // markRaw: los `watch` profundos de las consultas no recorren la base por dentro.
  localDb.value = markRaw(createCobroDb(name))
  return localDb.value
}

export function closeLocalDb() {
  localDb.value?.close()
  localDb.value = null
}

/** Borra la base de esa sesión (al cerrar sesión, después de subir todo). */
export async function deleteLocalDb(tenantId, userId) {
  const name = localDbName(tenantId, userId)
  if (localDb.value?.name === name) closeLocalDb()
  await Dexie.delete(name)
}

/** La base abierta; falla claro si se usa sin sesión. */
export function requireDb() {
  if (!localDb.value) throw new Error('No hay base local abierta: inicia sesión en un negocio.')
  return localDb.value
}

export const getMeta = async (db, key, fallback = null) => (await db.meta.get(key))?.value ?? fallback

export const setMeta = (db, key, value) => db.meta.put({ key, value })
