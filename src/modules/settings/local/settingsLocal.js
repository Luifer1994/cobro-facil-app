/** La configuración del negocio en la copia local. Sin descargar todavía, valores por defecto seguros. */
export const DEFAULT_SETTINGS = { overpayment_mode: 'next', overdue_after: 3, geofence_meters: 300, live_tracking: false, route_starts_at: '06:00', route_ends_at: '19:00' }

export async function readSettings(db) {
  const [row] = await db.settings.toArray()
  return { ...DEFAULT_SETTINGS, ...(row ?? {}) }
}
