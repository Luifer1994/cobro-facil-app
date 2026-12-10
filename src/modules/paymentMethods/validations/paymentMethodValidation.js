import { z } from 'zod'

const MAX_QR_BYTES = 4 * 1024 * 1024
const optionalText = (max) => z.string().trim().max(max, `Máximo ${max} caracteres`).optional().or(z.literal(''))

export const paymentMethodSchema = z.object({
  type: z.string().min(1, 'Elige el medio de pago'),
  name: optionalText(60),
  account_number: optionalText(40),
  account_holder: optionalText(120),
  breb_key: optionalText(60),
  qr: z.instanceof(File).refine((file) => file.size <= MAX_QR_BYTES, 'La imagen pesa más de 4 MB').nullable(),
  remove_qr: z.boolean(),
  require_proof: z.boolean(),
  is_active: z.boolean(),
}).refine((values) => values.type !== 'other' || !!values.name?.trim(), { path: ['name'], message: 'Escribe el nombre del banco' })
