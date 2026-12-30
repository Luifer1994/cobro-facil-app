import { existsSync, readFileSync } from 'node:fs'
import { afterEach, describe, expect, it } from 'vitest'
import { COUNTRY_OPTIONS, country, countryOf, currencyOptions, documentMessage, documentName, holidaysWord, isDocument, isPhone, phoneMessage, setCountry } from '@/lib/country'
import {
  documentLabel, documentNumber, money, moneyInputText, moneyShort, normalizeDocument, normalizePhone, number, personDocument, phone, phoneInternational, phoneTyping,
  pressMoneyKey, readMoneyInput, telHref, whatsappHref,
} from '@/lib/format'
import { festivos, schedule, setHolidays } from '@/lib/loan'

const nbsp = (text) => text.replace(/ /g, '\u00a0')
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')

afterEach(() => setCountry('CO'))

describe('la tabla de países', () => {
  it('es la misma del API y de la página', () => {
    const own = read('../../src/lib/country/countries.json')
    for (const path of ['../../../cobro-facil-api/resources/countries.json', '../../../cobro-facil-landing/src/lib/countries.json']) {
      if (existsSync(new URL(path, import.meta.url))) expect(read(path) === own, path).toBe(true)
    }
  })

  it('trae los 18 países, con ejemplos que cumplen sus propias reglas', () => {
    expect(COUNTRY_OPTIONS).toHaveLength(18)
    for (const { value } of COUNTRY_OPTIONS) {
      const place = countryOf(value)
      expect(isPhone(place.phone_example, place), value).toBe(true)
      expect(isDocument(place.document.example, '', place), value).toBe(true)
      expect(normalizeDocument(documentNumber(place.document.example, '', place), '', place), value).toBe(place.document.example)
      for (const item of place.business) {
        expect(isDocument(item.example, item.type, place), `${value} ${item.type}`).toBe(true)
        expect(normalizeDocument(documentNumber(item.example, item.type, place), item.type, place), `${value} ${item.type}`).toBe(item.example)
      }
      expect(normalizePhone(phone(place.phone_example, place), place), value).toBe(place.phone_example)
      expect(normalizePhone(`+${place.dial} ${place.mobile} ${phone(place.phone_example, place)}`, place), value).toBe(place.phone_example)
      expect(place.wallet, value).toBeTruthy()
    }
  })
})

describe('Colombia sigue igual que antes', () => {
  const before = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

  it('la plata', () => {
    for (const value of [0, 1, 50, 500, 999, 1000, 1234, 5000, 12500, 99999, 100000, 1234567, 421527450, 1e10, -500, -1234567, 5217.39, 12.5, -12.5, null, undefined]) {
      expect(money(value), String(value)).toBe(before.format(value ?? 0).replace(/\s/g, '\u00a0'))
    }
    expect([moneyShort(48_200_000), moneyShort(3_000_000), moneyShort(3_100_000_000), moneyShort(-2_500_000), moneyShort(850_000)]).toEqual(['$48,2 M', '$3 M', '$3,1 MM', '$-2,5 M', nbsp('$ 850.000')])
    expect(number(1250000)).toBe('1.250.000')
  })

  it('los celulares', () => {
    expect(phone('3004567890')).toBe('300 456 7890')
    expect(phone('30045')).toBe('30045')
    expect(phoneTyping('30045')).toBe('300 45')
    expect(telHref('300 456 7890')).toBe('tel:+573004567890')
    expect(whatsappHref('3004567890', 'Hola, ¿cómo va?')).toBe('https://wa.me/573004567890?text=Hola%2C%20%C2%BFc%C3%B3mo%20va%3F')
    expect(phoneInternational('3004567890')).toBe('+57 300 456 7890')
    expect(phoneMessage()).toBe('El celular debe tener 10 dígitos')
  })

  it('los documentos', () => {
    expect(personDocument('1083456789')).toBe('CC 1.083.456.789')
    expect(normalizeDocument('1.083.456.789 ')).toBe('1083456789')
    expect(documentLabel('NIT', '900123456-7')).toBe('NIT 900.123.456-7')
    expect(documentNumber('ab 123-456', 'CE')).toBe('AB123456')
    expect(documentMessage()).toBe('La cédula lleva solo números (entre 5 y 10)')
    expect([isDocument('1234'), isDocument('12345'), isDocument('12345678901')]).toEqual([false, true, false])
    expect([documentName('ese'), documentName('del'), holidaysWord()]).toEqual(['esa cédula', 'de la cédula', 'festivos'])
  })

  it('un país que no está en la tabla o sin país es Colombia', () => {
    setCountry(undefined)
    expect(country().code).toBe('CO')
    setCountry('US', 'USD')
    expect([country().code, country().currency]).toEqual(['CO', 'COP'])
  })
})

describe('en otro país', () => {
  it('la plata va en su moneda y los centavos solo salen si los hay', () => {
    setCountry('EC')
    expect([money(550), money(120000), money(-5), moneyShort(1234567), moneyShort(250_000_000)]).toEqual(['$ 5.50', '$ 1,200', '-$ 0.05', '$ 12,346', '$2.5 M'].map((text) => (text.includes('M') ? text : nbsp(text))))
    setCountry('PE')
    expect(money(123405)).toBe(nbsp('S/ 1,234.05'))
    setCountry('BR')
    expect(money(123450)).toBe(nbsp('R$ 1.234,50'))
    setCountry('PY')
    expect(money(1500000)).toBe(nbsp('₲ 1.500.000'))
    setCountry('VE', 'VES')
    expect([money(100050), currencyOptions(country()).map((item) => item.value)]).toEqual([nbsp('Bs 1.000,50'), ['USD', 'VES']])
  })

  it('WhatsApp y llamadas llevan su indicativo', () => {
    expect(whatsappHref('991234567', '', countryOf('EC'))).toBe('https://wa.me/593991234567')
    expect(whatsappHref('1123456789', '', countryOf('AR'))).toBe('https://wa.me/5491123456789')
    expect(whatsappHref('1187654321', '', countryOf('BR'))).toBe('https://wa.me/551187654321')
    expect(telHref('5512345678', countryOf('MX'))).toBe('tel:+525512345678')
    expect(normalizePhone('099 123 4567', countryOf('EC'))).toBe('991234567')
    expect(phone('11987654321', countryOf('BR'))).toBe('11 98765 4321')
    expect(phone('1187654321', countryOf('BR'))).toBe('11 8765 4321')
  })

  it('el documento es el suyo', () => {
    setCountry('PE')
    expect([documentName('ese'), documentMessage(), personDocument('45678912')]).toEqual(['ese DNI', 'El DNI lleva 8 números (o el carné de extranjería)', 'DNI 45678912'])
    setCountry('CL')
    expect([normalizeDocument('12.345.678-k'), personDocument('12345678K')]).toEqual(['12345678K', 'RUT 12345678-K'])
    setCountry('PA')
    expect(normalizeDocument('8-123-4567')).toBe('8-123-4567')
  })

  it('los festivos son los suyos y Colombia no se mezcla', () => {
    setCountry('PE')
    expect(festivos(2031).size).toBe(0)
    setHolidays(2031, [{ date: '2031-07-28', name: 'Fiestas Patrias' }])
    expect(festivos(2031).get('2031-07-28')).toBe('Fiestas Patrias')
    const plan = schedule({ monto: 50000, tasa: 20, cuotas: 3, redondeo: 10, inicio: '2031-07-27', offDays: [0], skipHolidays: true })
    expect(plan.cuotas.map((row) => row.fecha)).toEqual(['2031-07-29', '2031-07-30', '2031-07-31'])
    setCountry('CO')
    expect(festivos(2031).has('2031-07-28')).toBe(false)
    expect(festivos(2031).get('2031-07-20')).toBe('Independencia')
  })
})

describe('escribir plata con centavos', () => {
  const EC = countryOf('EC')
  const BR = countryOf('BR')
  /** Teclea letra por letra al final, como en un celular. */
  const typing = (keys, place = EC) => [...keys].reduce((state, key) => {
    const raw = state.text + key
    return readMoneyInput(raw, { caret: raw.length, typed: true }, place)
  }, { text: '', value: null })

  it('con coma o con punto da lo mismo', () => {
    expect(typing('12.5')).toMatchObject({ text: '12.5', value: 1250 })
    expect(typing('12,5')).toMatchObject({ text: '12.5', value: 1250 })
    expect(typing('1234.567')).toMatchObject({ text: '1,234.56', value: 123456 })
    expect(typing('1234,5', BR)).toMatchObject({ text: '1.234,5', value: 123450 })
    expect(typing('1234.5', BR)).toMatchObject({ text: '1.234,5', value: 123450 })
    expect(typing('.5')).toMatchObject({ text: '0.5', value: 50 })
    expect(typing('007')).toMatchObject({ text: '7', value: 700 })
    expect(typing('12a')).toMatchObject({ text: '12', value: 1200 })
  })

  it('escribir los miles no mete centavos', () => {
    expect(typing('1234567')).toMatchObject({ text: '1,234,567', value: 123456700 })
    expect(typing('1234567', BR)).toMatchObject({ text: '1.234.567', value: 123456700 })
  })

  it('borrar, corregir en la mitad y pegar', () => {
    expect(readMoneyInput('1,23', { caret: 4 }, EC)).toMatchObject({ text: '123', value: 12300 })
    expect(readMoneyInput('1,2934', { caret: 4, typed: true }, EC)).toMatchObject({ text: '12,934', value: 1293400, caret: 4 })
    expect(readMoneyInput('', {}, EC)).toMatchObject({ text: '', value: null })
    for (const text of ['1.234,50', '1,234.50', '$ 1234.50', '1234,5']) expect(readMoneyInput(text, { pasted: true }, EC).value, text).toBe(123450)
    expect(readMoneyInput('1.234', { pasted: true }, EC).value).toBe(123400)
    expect(readMoneyInput('99999999', { max: 5000 }, EC)).toMatchObject({ text: '50', value: 5000 })
  })

  it('lo guardado vuelve igual al campo', () => {
    for (const place of [EC, BR]) for (let value = 0; value < 250000; value += 37) expect(readMoneyInput(moneyInputText(value, place), {}, place).value).toBe(value)
    expect([moneyInputText(null, EC), moneyInputText(1205, EC), moneyInputText(120000, BR)]).toEqual(['', '12.05', '1.200'])
  })

  it('el teclado de cobro', () => {
    const press = (keys, place = EC) => keys.reduce((text, key) => pressMoneyKey(text, key, {}, place).text, '')
    expect(press(['1', '2', 'decimal', '5'])).toBe('12.5')
    expect(press(['decimal', '5', 'decimal'])).toBe('0.5')
    expect(press(['1', '2', 'decimal', 'del'])).toBe('12')
    expect(press(['1', '2', '3', '4', 'decimal', '0', '5'], BR)).toBe('1.234,05')
    expect(press(['1', '2', '3', '4', 'del'])).toBe('123')
    expect(press(['7', 'del', 'del'])).toBe('')
  })
})
