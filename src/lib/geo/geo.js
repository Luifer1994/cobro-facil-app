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

/**
 * Orden de visita: las primeras `keepNearest` paradas son siempre "la más cercana, y desde ahí la siguiente más
 * cercana" (lo que espera el cobrador al mirar el mapa). El resto se mejora con 2-opt (si dos tramos se cruzan, invierte
 * el pedazo del medio): el recorrido que queda es más corto y no se enreda. Camino abierto desde `start`. Tope de tiempo
 * para no trabar el celular con rutas grandes.
 */
export const optimizeRoute = (start, stops, { budgetMs = 60, keepNearest = 0 } = {}) => {
    // Para ordenar basta una distancia plana (mucho más rápida que la de la esfera; en una ciudad da el mismo orden).
    const k = Math.cos(((start?.lat ?? 0) * Math.PI) / 180)
    const d = (a, b) => (a && b ? Math.hypot(a.lat - b.lat, (a.lng - b.lng) * k) * 111320 : 0)
    const left = [...stops]
    const path = []
    let cur = start
    while (left.length) {
        let best = 0
        let bestD = Infinity
        for (let i = 0; i < left.length; i++) {
            const dist = d(cur, left[i])
            if (dist < bestD) { bestD = dist; best = i }
        }
        cur = left.splice(best, 1)[0]
        path.push(cur)
    }
    const n = path.length
    if (n < 4) return path.map((stop) => ({ ...stop, distance: straightDistance(start, stop) }))
    const began = Date.now()
    let improved = true
    while (improved && Date.now() - began < budgetMs) {
        improved = false
        for (let i = Math.min(keepNearest, n); i < n - 1; i++) {
            const before = i === 0 ? start : path[i - 1]
            for (let j = i + 1; j < n; j++) {
                const after = j === n - 1 ? null : path[j + 1]
                const delta = d(before, path[j]) + d(path[i], after) - d(before, path[i]) - d(path[j], after)
                if (delta < -0.5) {
                    path.splice(i, j - i + 1, ...path.slice(i, j + 1).reverse())
                    improved = true
                }
            }
            if (Date.now() - began >= budgetMs) break
        }
    }
    return path.map((stop) => ({ ...stop, distance: straightDistance(start, stop) }))
}

/** ¿El cobro se registró cerca de la casa? (alerta antifraude, configurable por negocio) */
export const isNearHome = (position, home, maxMeters = 300) => (straightDistance(position, home) ?? Infinity) <= maxMeters;
