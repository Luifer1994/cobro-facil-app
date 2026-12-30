import { z } from 'zod'
import { digits } from '@/lib/format'

// Celular de cualquier país (de 8 dígitos en Panamá a 13 con el indicativo de Brasil) o correo: el API sabe de quién es.
const isPhone = (value) => !value.includes('@') && /^\d{8,14}$/.test(digits(value))
const isEmail = (value) => z.string().email().safeParse(value).success

export const loginIdentifierSchema = z.object({
  login: z.string().trim().min(1, 'Escribe tu celular o tu correo')
    .refine((value) => isPhone(value) || isEmail(value), 'Escribe tu celular completo o un correo válido'),
})
export const loginPasswordSchema = z.object({ password: z.string().min(1, 'La contraseña es obligatoria') })
