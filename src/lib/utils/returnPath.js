/** El `?from=` de una pantalla, solo si es una ruta interna de la app ("/collect/map"); si no, null. */
export const safeReturnPath = (value) => (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : null)
