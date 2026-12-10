import { z } from 'zod'

const cap = z.number().int().min(1, 'Debe ser mayor que cero').nullable()

export const collectionRouteSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio').max(80, 'Máximo 80 caracteres'),
  color: z.string().min(1, 'Elige un color'),
  max_loan_amount: cap,
  max_portfolio: cap,
  is_active: z.boolean(),
  user_ids: z.array(z.string()),
}).refine(
  (values) => !values.max_loan_amount || !values.max_portfolio || values.max_loan_amount <= values.max_portfolio,
  { path: ['max_loan_amount'], message: 'No puede ser mayor que el tope de dinero en la calle.' },
)
