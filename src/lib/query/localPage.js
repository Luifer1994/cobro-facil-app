/** Una página de una lista en memoria con la forma del API paginado (`data`, `current_page`, `last_page`, `per_page`, `total`). */
export function localPage(rows, { page = 1, limit = 10 } = {}) {
  const perPage = Number(limit) || 10
  const current = Math.max(1, Number(page) || 1)
  return {
    data: rows.slice((current - 1) * perPage, current * perPage),
    current_page: current,
    per_page: perPage,
    total: rows.length,
    last_page: Math.max(1, Math.ceil(rows.length / perPage)),
  }
}

/** ¿El texto buscado está en alguno de los campos? Sin tildes ni mayúsculas; los números se comparan sin puntos. */
export function matchesSearch(search, ...fields) {
  const plain = (value) => String(value ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  const text = plain(search).trim()
  if (!text) return true
  const digits = text.replace(/\D/g, '')
  return fields.some((field) => plain(field).includes(text) || (digits.length >= 3 && String(field ?? '').replace(/\D/g, '').includes(digits)))
}
