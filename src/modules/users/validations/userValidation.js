import { z } from 'zod'

const roleId = z.number({ error: 'Elige un rol' }).int().positive('Elige un rol')

export const userSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio'),
  email: z.string().trim().email('Correo inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres').optional().or(z.literal('')),
  role_id: roleId,
  is_active: z.boolean().default(true),
})

export const createUserSchema = userSchema.extend({ password: z.string().min(8, 'Mínimo 8 caracteres') })
