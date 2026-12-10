import { z } from 'zod'

const name = z.string().trim().min(1, 'El nombre del negocio es obligatorio').max(120, 'Máximo 120 caracteres')

export const createTenantSchema = z.object({
  name,
  admin_name: z.string().trim().min(1, 'El nombre del administrador es obligatorio'),
  email: z.string().trim().email('Correo inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
})

export const tenantSchema = z.object({
  name,
  is_active: z.boolean().default(true),
})
