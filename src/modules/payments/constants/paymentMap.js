/** A menos de esto de la casa del cliente, "llegaste" (la parada late). */
/** Paradas con número y con la línea fuerte: las próximas. El resto va en puntos chicos y con la línea tenue. */
export const ROUTE_NUMBERED_STOPS = 10

export const ARRIVAL_METERS = 40
/** Si el GPS es más impreciso que esto no se avisa la llegada (daría falsos "llegaste"). */
export const ARRIVAL_MAX_ACCURACY = 60
/** Cuánto hay que moverse para volver a ordenar la ruta y pedir otra vez el camino por las calles. */
export const REROUTE_METERS = 30

export const STATE_NOTE = { mora: 'En mora', atrasado: 'Atrasado', 'al-dia': 'Al día' }
