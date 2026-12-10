import { z } from 'zod'
import { loanChargesSchema } from '@/modules/loans/validations'

const percent = z.number({ error: 'Escribe un porcentaje' }).min(0, 'Mínimo 0 %').max(100, 'Máximo 100 %')
const time = z.string().regex(/^\d{2}:\d{2}$/, 'Elige una hora')

export const settingSchema = z.object({
  interest_options: z.array(percent).min(1, 'Deja al menos una opción de interés').max(8, 'Máximo 8 opciones'),
  default_interest: percent,
  collectors_can_change_interest: z.boolean(),
  show_monthly_rate: z.boolean(),
  off_days: z.array(z.number().int().min(0).max(6)).max(6, 'Debe quedar al menos un día de cobro'),
  skip_holidays: z.boolean(),
  frequencies: z.array(z.string()).min(1, 'Elige al menos una frecuencia'),
  rounding: z.number(),
  overpayment_mode: z.enum(['next', 'last']),
  overdue_after: z.number({ error: 'Escribe cuántas cuotas' }).int().min(1, 'Mínimo 1 cuota').max(30, 'Máximo 30 cuotas'),
  late_fee: z.number().int().min(0).nullable(),
  geofence_alert: z.boolean(),
  geofence_meters: z.number({ error: 'Escribe la distancia' }).int().min(50, 'Mínimo 50 m').max(5000, 'Máximo 5.000 m'),
  live_tracking: z.boolean(),
  route_starts_at: time,
  route_ends_at: time,
  void_requires_approval: z.boolean(),
  offline_mode: z.boolean(),
  whatsapp_reminders: z.boolean(),
  loan_charges: loanChargesSchema,
}).refine((values) => values.route_ends_at > values.route_starts_at, { path: ['route_ends_at'], message: 'Debe terminar después de empezar' })
