import { country } from '@/lib/country'

/** La configuración del negocio en la copia local. Sin descargar todavía, valores por defecto seguros. */
// Lo mismo que trae el negocio por defecto (BusinessSetting del API): así nada queda vacío si aún no bajó la configuración.
export const DEFAULT_SETTINGS = {
  overpayment_mode: 'next', overdue_after: 3, geofence_meters: 300, live_tracking: false, route_starts_at: '06:00', route_ends_at: '19:00',
  interest_options: [10, 15, 20, 25], default_interest: 20, frequencies: ['diario', 'semanal', 'quincenal', 'mensual'],
  off_days: [0], skip_holidays: true, loan_charges: [],
}

export async function readSettings(db) {
  const [row] = await db.settings.toArray()
  return { ...DEFAULT_SETTINGS, rounding: country().money.rounding, ...(row ?? {}) }
}
