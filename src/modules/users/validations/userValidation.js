import { z } from 'zod'

const roleId = z.number({ error: 'Elige un rol' }).int().positive('Elige un rol')
const optionalEmail = z.string().trim().email('Correo inválido').optional().or(z.literal(''))
const optionalPhone = z.string().regex(/^\d{10}$/, 'El celular debe tener 10 dígitos').optional().or(z.literal(''))
const amount = z.number().int().min(0, 'No puede ser negativo').nullable()

/**
 * En un negocio el usuario entra con su celular (obligatorio) y el correo es opcional; en el panel
 * central es al revés. La contraseña solo es obligatoria al crear.
 */
export const userSchemaFor = ({ inTenant, creating }) => z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio'),
  email: inTenant ? optionalEmail : z.string().trim().email('Correo inválido'),
  phone: inTenant ? z.string().regex(/^\d{10}$/, 'El celular debe tener 10 dígitos') : optionalPhone,
  document_number: z.string().regex(/^\d{5,10}$/, 'Entre 5 y 10 dígitos').optional().or(z.literal('')),
  password: creating ? z.string().min(8, 'Mínimo 8 caracteres') : z.string().min(8, 'Mínimo 8 caracteres').optional().or(z.literal('')),
  role_id: roleId,
  is_active: z.boolean().default(true),
  route_ids: z.array(z.string()),
  daily_base: amount,
  loan_limit: amount,
  can_change_interest: z.boolean(),
  require_payment_photo: z.boolean(),
})
