import { z } from 'zod'

export const collectionRouteSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio').max(80, 'Máximo 80 caracteres'),
  color: z.string().min(1, 'Elige un color'),
  daily_goal: z.number({ error: 'Escribe la meta diaria' }).int().min(0, 'No puede ser negativa'),
  loan_limit: z.number().int().min(0, 'No puede ser negativo').nullable(),
  is_active: z.boolean(),
  user_ids: z.array(z.string()),
})
