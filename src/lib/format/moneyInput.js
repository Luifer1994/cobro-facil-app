import { country } from '@/lib/country'

const separators = (money) => (money.locale === 'es-MX' ? { decimal: '.', group: ',' } : { decimal: ',', group: '.' })

const grouped = (whole, group) => whole.replace(/\B(?=(\d{3})+(?!\d))/g, group)

/** Los centavos guardados como texto para editar: 123450 → "1,234.50", 120000 → "1,200", null → "". */
export function moneyInputText(value, { money } = country()) {
  if (value === null || value === undefined || value === '') return ''
  const { decimal, group } = separators(money)
  const total = Math.max(0, Math.round(Number(value) || 0))
  const cents = total % money.units
  return grouped(String(Math.floor(total / money.units)), group) + (cents ? decimal + String(cents).padStart(money.decimals, '0') : '')
}

/**
 * Lo que se escribe en un campo de plata con centavos. En los teclados del celular el decimal sale "," o "." según la
 * región del teléfono: el separador que se acaba de teclear (`typed`) es el decimal, sea cual sea. Lo pegado se entiende
 * por su forma: "1.234,50" y "1,234.50" son lo mismo.
 * Devuelve { text, value, caret }: el texto con miles, el entero en centavos (null si quedó vacío) y dónde va el cursor.
 */
export function readMoneyInput(raw, { caret = raw.length, typed = false, pasted = false, max = Infinity } = {}, { money } = country()) {
  const { decimal, group } = separators(money)
  let point = -1
  if (typed && /[.,]/.test(raw[caret - 1] ?? '')) point = caret - 1
  else if (pasted) point = raw.search(/[.,]\d{0,2}$/)
  else point = raw.indexOf(decimal)

  let whole = ''
  let cents = ''
  let before = 0 // dígitos (y el decimal) que quedan a la izquierda del cursor
  for (let index = 0; index < raw.length; index += 1) {
    const digit = /\d/.test(raw[index])
    if (index === point) { if (index < caret) before += 1; continue }
    if (!digit) continue
    if (point !== -1 && index > point) {
      if (cents.length >= money.decimals) continue
      cents += raw[index]
    } else whole += raw[index]
    if (index < caret) before += 1
  }
  const zeros = whole.length - whole.replace(/^0+(?=\d)/, '').length
  whole = whole.slice(zeros)
  before = Math.max(0, before - zeros)
  if (point !== -1 && !whole) { whole = '0'; before += 1 }
  if (!whole) return { text: '', value: null, caret: 0 }

  const value = Number(whole) * money.units + Number(cents.padEnd(money.decimals, '0') || 0)
  if (value > max) {
    const text = moneyInputText(max, { money })
    return { text, value: max, caret: text.length }
  }
  const text = grouped(whole, group) + (point === -1 ? '' : decimal + cents)
  let position = 0
  for (let seen = 0; position < text.length && seen < before; position += 1) if (text[position] !== group) seen += 1
  return { text, value, caret: position }
}

/** Una tecla del teclado de cobro sobre lo que ya hay escrito ("12", "12.", "12.5"). `key`: dígito, "decimal" o "del". */
export function pressMoneyKey(text, key, options = {}, c = country()) {
  if (key === 'del') return readMoneyInput(text.slice(0, -1), options, c)
  const { decimal } = separators(c.money)
  if (key === 'decimal') return text.includes(decimal) ? readMoneyInput(text, options, c) : readMoneyInput(`${text || '0'}${decimal}`, { ...options, typed: true }, c)
  return readMoneyInput(text + key, options, c)
}

export const decimalSign = (c = country()) => separators(c.money).decimal
