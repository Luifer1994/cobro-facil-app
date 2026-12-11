import { z } from 'zod'

const MB = 1024 * 1024
const optionalText = (max) => z.string().trim().max(max, `Máximo ${max} caracteres`).optional().or(z.literal(''))
const image = (maxMb) => z.instanceof(File).refine((file) => file.size <= maxMb * MB, `La imagen pesa más de ${maxMb} MB`).nullable()

export const paymentMethodSchema = z.object({
  name: z.string().trim().min(1, 'Escribe el nombre del medio').max(60, 'Máximo 60 caracteres'),
  account_number: optionalText(40),
  account_holder: optionalText(120),
  logo: image(2),
  remove_logo: z.boolean(),
  qr: image(4),
  remove_qr: z.boolean(),
  require_proof: z.boolean(),
  is_active: z.boolean(),
  // business: del negocio (opcional: solo para algunas personas) · personal: cuenta de una persona (su saldo es de su caja).
  kind: z.enum(['business', 'personal']),
  owner_id: z.string().nullable(),
  restrict_users: z.boolean(),
  user_ids: z.array(z.string()),
}).refine((value) => value.kind !== 'personal' || !!value.owner_id, { path: ['owner_id'], message: 'Elige de quién es la cuenta' })
  .refine((value) => value.kind !== 'business' || !value.restrict_users || value.user_ids.length > 0, { path: ['user_ids'], message: 'Elige al menos una persona' })
