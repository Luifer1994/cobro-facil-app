import { z } from 'zod'
import { digits } from '@/lib/format'

// Celular colombiano (10 dígitos, con o sin +57 y espacios) o correo.
const isPhone = (value) => !value.includes('@') && digits(value).replace(/^57(?=\d{10}$)/, '').length === 10
const isEmail = (value) => z.string().email().safeParse(value).success

export const loginIdentifierSchema = z.object({
  login: z.string().trim().min(1, 'Escribe tu celular o tu correo')
    .refine((value) => isPhone(value) || isEmail(value), 'Escribe un celular de 10 dígitos o un correo válido'),
})
export const loginPasswordSchema = z.object({ password: z.string().min(1, 'La contraseña es obligatoria') })
