import { z } from 'zod'

export const roleSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio'),
  permission_ids: z.array(z.number()).min(1, 'Elige al menos un permiso'),
})
