import { OFFLINE_MAP } from '@/config/map'

/**
 * La copia del mapa en el teléfono: una tabla de IndexedDB, dirección → contenido. IndexedDB y
 * no la caché HTTP porque funciona igual en el navegador y dentro de la app (iOS y Android), y
 * aguanta varios megas.
 *
 * Nada de aquí lanza: si el teléfono no deja guardar (modo privado, sin espacio), el mapa
 * simplemente funciona como siempre, con red.
 */
let opening = null

// Se le pide al sistema que no borre lo guardado cuando le falte espacio. En el teléfono no
// muestra ningún aviso: es una petición, y la app funciona igual si la niega.
navigator.storage?.persist?.().catch(() => {})

function open() {
  opening ??= new Promise((resolve) => {
    try {
      const request = indexedDB.open(OFFLINE_MAP.database, 1)

      request.onupgradeneeded = () => {
        request.result.createObjectStore(OFFLINE_MAP.store).createIndex('at', 'at')
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })

  return opening
}

async function run(mode, work) {
  const database = await open()
  if (!database) return undefined

  return new Promise((resolve) => {
    try {
      const transaction = database.transaction(OFFLINE_MAP.store, mode)
      const request = work(transaction.objectStore(OFFLINE_MAP.store))

      transaction.oncomplete = () => resolve(request?.result)
      transaction.onerror = () => resolve(undefined)
      transaction.onabort = () => resolve(undefined)
    } catch {
      resolve(undefined)
    }
  })
}

/** @returns {Promise<ArrayBuffer|undefined>} */
export const readStored = async (url) => (await run('readonly', (store) => store.get(url)))?.data

export const isStored = async (url) => Boolean(await run('readonly', (store) => store.count(url)))

let writes = 0

export async function store(url, data) {
  await run('readwrite', (table) => table.put({ data, at: Date.now() }, url))

  // De vez en cuando se revisa el tope; no en cada guardado.
  if (++writes % 200 === 0) prune()
}

async function prune() {
  const count = (await run('readonly', (table) => table.count())) ?? 0
  if (count <= OFFLINE_MAP.maxEntries) return

  let left = OFFLINE_MAP.pruneBatch

  await run('readwrite', (table) => {
    // Por fecha: se va primero lo que hace más tiempo no se guarda.
    table.index('at').openCursor().onsuccess = ({ target }) => {
      const cursor = target.result
      if (!cursor || left-- <= 0) return

      cursor.delete()
      cursor.continue()
    }
  })
}
