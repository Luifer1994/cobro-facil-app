/**
 * Módulos que funcionan sin señal: patrón "manifiesto por módulo".
 *
 * Cada módulo declara en `modules/<módulo>/offline/<módulo>Offline.js`, con defineOfflineModule():
 * - `tables`: lo que baja del servidor a la base del celular, con sus índices de Dexie ('id, loan_id, sync_version').
 *   El nombre es el mismo de `changes` en el pull del API (PullChangesService).
 * - `commands`: lo que se puede hacer sin señal. La clave es el tipo (el mismo de CommandHandlers en el API) y el valor
 *   cómo se ve en Sincronización (`title`, `icon`), si crea algo con el id del celular (`creates`: no se encola dos veces
 *   con el mismo id) y si es trabajo en la calle (`field`: prende la ubicación en vivo).
 *
 * src/config/offline.js los registra al arrancar, como el router junta las rutas. El motor (bajar, subir, el botón
 * Sincronizar, la pantalla Sincronización) no conoce módulos: baja todas las tablas registradas y sube la bandeja entera,
 * en orden. Un módulo nuevo sin señal = su manifiesto + su línea en config/offline.js + su handler en el API.
 */

const modules = new Map()

/** Tablas del propio motor (no son de un módulo). */
const CORE = { name: 'sync', tables: { holidays: 'date' }, commands: {} }

const all = () => [CORE, ...modules.values()]

export const defineOfflineModule = ({ name, tables = {}, commands = {} }) => Object.freeze({ name, tables, commands })

/** Registra los manifiestos (una vez; volver a registrar el mismo módulo no hace nada). Falla si dos declaran lo mismo. */
export function registerOfflineModules(list) {
  for (const manifest of list) {
    if (modules.has(manifest.name)) continue
    for (const other of all()) {
      const table = Object.keys(manifest.tables).find((key) => key in other.tables)
      const command = Object.keys(manifest.commands).find((key) => key in other.commands)
      if (table || command) throw new Error(`Sin señal: "${manifest.name}" y "${other.name}" declaran ${table ? `la tabla ${table}` : `el comando ${command}`}`)
    }
    modules.set(manifest.name, manifest)
  }
}

/** { tabla: índices } de todo lo que baja al celular. */
export const offlineTables = () => Object.assign({}, ...all().map((manifest) => manifest.tables))

/** Los nombres de las tablas de datos (copia del servidor). */
export const dataTables = () => Object.keys(offlineTables())

/** Cómo se ve y cómo se comporta un tipo de comando ({ title, icon, creates, field, module }). */
export const commandMeta = (type) => {
  for (const manifest of all()) {
    if (type in manifest.commands) return { ...manifest.commands[type], module: manifest.name }
  }
  return null
}

/** Crea algo con el id del celular: no se encola dos veces con el mismo id. */
export const isCreateCommand = (type) => !!commandMeta(type)?.creates

/** Tipos que son trabajo en la calle (prenden la ubicación en vivo). */
export const fieldCommandTypes = () => all().flatMap((manifest) => Object.entries(manifest.commands).filter(([, meta]) => meta.field).map(([type]) => type))

/** Solo para pruebas: empezar sin módulos. */
export const resetOfflineModules = () => modules.clear()
