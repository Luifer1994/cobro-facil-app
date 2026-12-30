import { shallowRef } from 'vue'
import table from '@/lib/country/countries.json'

/**
 * El país de un negocio: moneda, indicativo, celular, documentos y festivos. La tabla (countries.json) es la misma del
 * API (resources/countries.json) y de la página: si cambia una, cambian todas (tests/lib/country.test.js las compara).
 *
 * La plata se guarda siempre en enteros de la unidad más pequeña que usa el país: pesos en Colombia (1), centavos en
 * Ecuador o Perú (100 = un dólar o un sol). Las cuentas son las mismas en todos; solo cambia cómo se escribe y se muestra.
 */
export const DEFAULT_COUNTRY = 'CO'

/** El país con ese código. Uno que no está en la tabla cae en Colombia; una moneda que no es de ese país, en la primera suya. */
export function countryOf(code, currency) {
  const key = table.countries[code] ? code : DEFAULT_COUNTRY
  const data = table.countries[key]
  const money = data.currencies.includes(currency) ? currency : data.currencies[0]
  return { ...data, code: key, currency: money, money: { ...table.currencies[money], units: 10 ** table.currencies[money].decimals } }
}

const active = shallowRef(countryOf(DEFAULT_COUNTRY))

/** El país del negocio con sesión abierta (Colombia si no hay). Es reactivo: las pantallas se repintan al cambiar. */
export const country = () => active.value

/** Lo llama la sesión (authStore) al entrar, al salir y al abrir la app. */
export function setCountry(code, currency) {
  const next = countryOf(code, currency)
  if (next.code !== active.value.code || next.currency !== active.value.currency) active.value = next
}

export const COUNTRY_OPTIONS = Object.entries(table.countries)
  .map(([value, data]) => ({ value, label: data.name }))
  .sort((a, b) => a.label.localeCompare(b.label, 'es'))

export const currencyOptions = (c) => c.currencies.map((value) => {
  const { name, symbol } = table.currencies[value]
  return { value, label: `${name.charAt(0).toUpperCase()}${name.slice(1)} (${symbol})` }
})

export const timezoneOptions = (c) => c.timezones.map((zone) => ({ value: zone.id, label: zone.name }))

const FEMININE = { el: 'la', ese: 'esa', un: 'una', del: 'de la', ningún: 'ninguna' }

/** Con qué se identifica una persona, con su artículo: "la cédula", "esa cédula", "el DNI", "ese DNI". */
export function documentName(article = '', c = country()) {
  const word = c.document.gender === 'f' ? FEMININE[article] ?? article : article
  return `${word} ${c.document.name}`.trim()
}

export const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1)

/** "La cédula lleva solo números (entre 5 y 10)" */
export const documentMessage = (c = country()) => `${capitalize(documentName('el', c))} lleva ${c.document.rule}`

/** El documento de una persona o, con `type`, el de un negocio (NIT, RUC, RFC…). */
export const documentSpec = (type, c = country()) => (type ? c.business.find((item) => item.type === type) : null) ?? c.document

export const isDocument = (value, type = '', c = country()) => new RegExp(documentSpec(type, c).pattern).test(String(value ?? ''))

/** ¿Es un celular completo del país? Solo los dígitos nacionales, sin indicativo. */
export const isPhone = (value, c = country()) => /^\d+$/.test(String(value ?? '')) && c.phone.includes(String(value).length)

export const phoneMessage = (c = country()) => `El celular debe tener ${c.phone.join(' u ')} dígitos`

/** "festivos" en Colombia, "feriados" en Perú, "días festivos" en México. */
export const holidaysWord = (c = country()) => c.holiday.split(' ').map((word) => `${word}s`).join(' ')
