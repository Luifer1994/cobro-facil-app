import { z } from 'zod'
export const loginEmailSchema = z.object({ email: z.string().email('Correo inválido') })
export const loginPasswordSchema = z.object({ password: z.string().min(1, 'La contraseña es obligatoria') })
