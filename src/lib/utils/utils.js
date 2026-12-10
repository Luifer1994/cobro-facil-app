const COP = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })

export function money(value, opts = {}) {
  const n = Number(value) || 0
  const abs = COP.format(Math.abs(Math.round(n)))
  const pre = n < 0 ? '−' : opts.sign && n > 0 ? '+' : ''
  return `${pre}$\u00A0${abs}`
}

export function num(value) {
  return COP.format(Number(value) || 0)
}

export function toLocalDate(value) {
  if (value instanceof Date) return value
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(`${value}T00:00:00`)
  return new Date(value)
}

export function formatDate(date) {
  if (!date) return ''
  const d = toLocalDate(date)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatTime(date) {
  if (!date) return ''
  const d = toLocalDate(date)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' })
}

export function initials(name = '') {
  return String(name).trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w.charAt(0)).join('').toUpperCase()
}

export function debounce(fn, ms = 250) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }
}
