// Distancia en línea recta (haversine), en metros. Solo para mostrar "a 1,2 km";
// la distancia de la ruta real viene de OSRM en el backend.
export const straightDistance = (a, b) => {
    if (!a || !b) return null;
    const rad = (deg) => (deg * Math.PI) / 180;
    const dLat = rad(b.lat - a.lat);
    const dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return Math.round(2 * 6371000 * Math.asin(Math.sqrt(h)));
};

/** Orden por cercanía (vecino más cercano) desde la posición del cobrador.
 *  Es el orden de "Mi ruta" y se recalcula cuando el cliente paga y sale del mapa de hoy. */
export const orderByProximity = (start, stops) => {
    const left = [...stops];
    const out = [];
    let cur = start;
    while (left.length) {
        let best = 0;
        left.forEach((s, i) => {
            if (straightDistance(cur, s) < straightDistance(cur, left[best])) best = i;
        });
        cur = left.splice(best, 1)[0];
        out.push({ ...cur, distance: straightDistance(start, cur) });
    }
    return out;
};

/** ¿El cobro se registró cerca de la casa? (alerta antifraude, configurable por negocio) */
export const isNearHome = (position, home, maxMeters = 300) => (straightDistance(position, home) ?? Infinity) <= maxMeters;
