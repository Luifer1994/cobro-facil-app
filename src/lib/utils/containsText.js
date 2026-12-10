const plain = (value) => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()

/** Si `text` contiene lo escrito, sin importar mayúsculas ni tildes ("maria" encuentra "María"). */
export const containsText = (text, typed) => plain(text).includes(plain(typed))
