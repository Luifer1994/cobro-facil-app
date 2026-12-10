import { z } from 'zod'

/** Condiciones de un crédito (renovar). Nuevo crédito le suma el cliente. */
export const loanTermsSchema = z.object({
  amount: z.number({ error: 'Escribe cuánto le prestas' }).int().min(1000, 'Presta por lo menos $ 1.000'),
  interest_rate: z.number({ error: 'Elige el interés' }).min(0, 'No puede ser negativo').max(100, 'Máximo 100 %'),
  installments_count: z.number({ error: 'Escribe el número de cuotas' }).int().min(1, 'Por lo menos 1 cuota').max(366, 'Máximo 366 cuotas'),
  frequency: z.string().min(1, 'Elige cada cuánto paga'),
  every_days: z.number().int().min(1, 'Mínimo 1 día').max(60, 'Máximo 60 días').nullable(),
  off_days: z.array(z.number().int().min(0).max(6)).max(6, 'Deja por lo menos un día de cobro'),
  skip_holidays: z.boolean(),
  rounding: z.number().int(),
  payment_method_id: z.string({ error: 'Elige cómo entregas el dinero' }).min(1, 'Elige cómo entregas el dinero'),
}).refine((values) => values.frequency !== 'cada' || values.every_days, { path: ['every_days'], message: 'Escribe cada cuántos días paga' })

export const loanSchema = loanTermsSchema.and(z.object({
  client_id: z.string({ error: 'Busca y elige el cliente' }).min(1, 'Busca y elige el cliente'),
}))
