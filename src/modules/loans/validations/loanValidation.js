import { z } from 'zod'
import { country } from '@/lib/country'
import { money } from '@/lib/format'

/** Un cargo al prestar (seguro, papelería…). Lo usan la configuración del negocio y el crédito. */
export const loanChargeSchema = z.object({
  name: z.string().trim().min(1, 'Escribe el nombre del cargo').max(40, 'Máximo 40 letras'),
  type: z.enum(['percent', 'fixed']),
  value: z.number({ error: 'Escribe el valor del cargo' }).positive('Escribe el valor del cargo'),
}).refine((charge) => charge.type !== 'percent' || charge.value <= 50, { path: ['value'], message: 'Un cargo en porcentaje no pasa de 50 %' })

export const loanChargesSchema = z.array(loanChargeSchema).max(5, 'Máximo 5 cargos')
  .refine((charges) => new Set(charges.map((charge) => charge.name.trim().toLowerCase())).size === charges.length, 'No repitas el nombre de un cargo')

const loanTermsSchema = z.object({
  amount: z.number({ error: 'Escribe cuánta plata le entregas' }).int()
    .refine((value) => value >= country().money.min_loan, { error: () => `Presta por lo menos ${money(country().money.min_loan)}` }),
  interest_rate: z.number({ error: 'Elige el interés' }).min(0, 'No puede ser negativo').max(100, 'Máximo 100 %'),
  installments_count: z.number({ error: 'Escribe el número de cuotas' }).int().min(1, 'Por lo menos 1 cuota').max(366, 'Máximo 366 cuotas'),
  frequency: z.string().min(1, 'Elige cada cuánto paga'),
  every_days: z.number().int().min(1, 'Mínimo 1 día').max(60, 'Máximo 60 días').nullable(),
  off_days: z.array(z.number().int().min(0).max(6)).max(6, 'Deja por lo menos un día de cobro'),
  skip_holidays: z.boolean(),
  rounding: z.number().int(),
  charges: loanChargesSchema,
  disbursements: z.array(z.object({
    payment_method_id: z.string({ error: 'Elige el medio de cada parte' }).min(1, 'Elige el medio de cada parte'),
    amount: z.number().int().min(0),
  })).min(1, 'Elige cómo entregas el dinero'),
}).refine((values) => values.frequency !== 'cada' || values.every_days, { path: ['every_days'], message: 'Escribe cada cuántos días paga' })

/** Un crédito, nuevo o que renueva otro: el cliente y las condiciones. `amount` es el crédito completo (con el saldo que se suma). */
export const loanSchema = loanTermsSchema.and(z.object({
  client_id: z.string({ error: 'Busca y elige el cliente' }).min(1, 'Busca y elige el cliente'),
}))
