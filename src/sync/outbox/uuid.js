/**
 * UUID v7: los primeros 48 bits son la hora en milisegundos, así ordenar por id es ordenar por hora de creación.
 * Dentro del mismo milisegundo un contador (12 bits) mantiene el orden: la bandeja sale en el orden en que se creó.
 */
let lastMs = -1
let counter = 0

const hex = (value, length) => value.toString(16).padStart(length, '0')

export const uuidv7 = (now = Date.now()) => {
  if (now <= lastMs) {
    counter += 1
    if (counter > 0xfff) {
      lastMs += 1
      counter = 0
    }
  } else {
    lastMs = now
    counter = Math.floor(Math.random() * 0x400)
  }
  const random = crypto.getRandomValues(new Uint8Array(8))
  random[0] = (random[0] & 0x3f) | 0x80
  const tail = [...random].map((byte) => hex(byte, 2)).join('')
  const ms = hex(lastMs, 12)
  return `${ms.slice(0, 8)}-${ms.slice(8, 12)}-7${hex(counter, 3)}-${tail.slice(0, 4)}-${tail.slice(4, 16)}`
}

/** Los últimos 8 caracteres (la parte al azar) sirven de número corto en un recibo hecho sin señal. */
export const shortId = (id) => String(id ?? '').replace(/-/g, '').slice(-8).toUpperCase()
