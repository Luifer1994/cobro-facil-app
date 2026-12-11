import Dexie from 'dexie'
import { offlineTables } from '@/sync/registry'

/**
 * La base del celular. Las tablas de datos son una copia de lo que baja del servidor (mismos campos que el API); la
 * bandeja (`outbox`) guarda lo que el cobrador hizo y todavía no confirma el servidor. Al leer, lo pendiente se
 * proyecta encima de la copia: si el servidor rechaza algo, basta con sacarlo de la bandeja.
 * Las tablas de datos las declara cada módulo en su manifiesto (src/sync/registry).
 */
/** Tablas del motor: la bandeja, sus fotos, las posiciones por subir y datos sueltos (cursor, ruta, última vez). */
export const ENGINE_TABLES = {
  outbox: 'id, status, entity_id, type',
  files: 'id, command_id',
  positions: 'id, recorded_at',
  meta: 'key',
}

/**
 * Versión del esquema. Súbela (+1) cuando un manifiesto agrega una tabla o cambia índices: Dexie compara y migra solo
 * (tests/sync/schema.test.js avisa si se olvida). Historia: 1 base · 2 notas rápidas · 3 la caja · 4 manifiestos.
 */
export const SCHEMA_VERSION = 4

/** Las tablas de datos son las que declaran los módulos (src/sync/registry, src/config/offline). */
export const createCobroDb = (name) => {
  const db = new Dexie(name)
  db.version(SCHEMA_VERSION).stores({ ...offlineTables(), ...ENGINE_TABLES })
  return db
}
