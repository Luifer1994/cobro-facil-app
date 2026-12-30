import { z } from 'zod'
import { documentMessage, isDocument, isPhone, phoneMessage } from '@/lib/country'

const roleId = z.number({ error: 'Elige un rol' }).int().positive('Elige un rol')
const optionalEmail = z.string().trim().email('Correo inválido').optional().or(z.literal(''))
const optionalPhone = z.string().refine((value) => value === '' || isPhone(value), { error: () => phoneMessage() }).optional()
const amount = z.number().int().min(0, 'No puede ser negativo').nullable()

/**
 * En un negocio el usuario entra con su celular (obligatorio) y el correo es opcional; en el panel
 * central es al revés. La contraseña solo es obligatoria al crear.
 */
export const userSchemaFor = ({ inTenant, creating }) => z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio'),
  email: inTenant ? optionalEmail : z.string().trim().email('Correo inválido'),
  phone: inTenant ? z.string().refine((value) => isPhone(value), { error: () => phoneMessage() }) : optionalPhone,
  document_number: z.string().refine((value) => value === '' || isDocument(value), { error: () => documentMessage() }).optional(),
  password: creating ? z.string().min(8, 'Mínimo 8 caracteres') : z.string().min(8, 'Mínimo 8 caracteres').optional().or(z.literal('')),
  role_id: roleId,
  is_active: z.boolean().default(true),
  route_ids: z.array(z.string()),
  loan_limit: amount,
  can_change_interest: z.boolean(),
  require_payment_photo: z.boolean(),
})
