/** A menos de esto de la casa del cliente, "llegaste" (la parada late). */
export const ARRIVAL_METERS = 40
/** Si el GPS es más impreciso que esto no se avisa la llegada (daría falsos "llegaste"). */
export const ARRIVAL_MAX_ACCURACY = 60
/** Cuánto hay que moverse para volver a ordenar la ruta y pedir otra vez el camino por las calles. */
export const REROUTE_METERS = 30

/** La línea de la ruta sigue solo las próximas paradas: con 200 clientes, unirlos todos tapa el mapa. */
export const ROUTE_PREVIEW_STOPS = 8

export const STATE_NOTE = { mora: 'En mora', atrasado: 'Atrasado', 'al-dia': 'Al día' }
