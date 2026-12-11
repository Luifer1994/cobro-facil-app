/** A menos de esto de la casa del cliente, "llegaste" (la parada late). */
/** Paradas con número y con la línea fuerte: las próximas. El resto va en puntos chicos y con la línea tenue. */
export const ROUTE_NUMBERED_STOPS = 10

/** La línea tenue va hasta el final si la ruta tiene hasta ROUTE_TRAIL_FULL paradas; si no, las siguientes ROUTE_TRAIL_STOPS (si no, es una telaraña). */
export const ROUTE_TRAIL_FULL = 250
export const ROUTE_TRAIL_STOPS = 150

export const ARRIVAL_METERS = 40
/** Si el GPS es más impreciso que esto no se avisa la llegada (daría falsos "llegaste"). */
export const ARRIVAL_MAX_ACCURACY = 60
/** Cuánto hay que moverse para volver a ordenar la ruta y pedir otra vez el camino por las calles. */
export const REROUTE_METERS = 30

export const STATE_NOTE = { mora: 'En mora', atrasado: 'Atrasado', 'al-dia': 'Al día' }
