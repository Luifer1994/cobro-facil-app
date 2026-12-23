/**
 * Errores de consultas al API, en un solo lugar. Las consultas que fallan (QueryCache.onError) llegan aquí y se avisan
 * una vez (sin repetir el mismo aviso seguido). No se avisa:
 * - sin señal o servidor inalcanzable: lo dice la barra de sincronización;
 * - 401: la sesión se renueva o cierra sola;
 * - 404 y 422: la pantalla los muestra ("No encontramos…", errores del formulario);
 * - consultas con `meta: { silent: true }`.
 * El aviso lo pinta el layout (useRequestErrors) escuchando el evento `app:request-error`.
 */
const SKIP = new Set([401, 404, 422])
const REPEAT_AFTER_MS = 15_000
const lastShown = new Map()

export function describeRequestError(error) {
  if (error?.code === 'ECONNABORTED' || /timeout/i.test(error?.message ?? '')) {
    return { title: 'El servidor tardó demasiado', detail: 'Revisa tu señal e inténtalo de nuevo.' }
  }
  const status = error?.response?.status
  if (!status) return null
  if (SKIP.has(status)) return null
  if (status === 403) return { title: 'No tienes permiso', detail: error.response?.data?.message || 'Tu rol no puede ver esto. Pídeselo al administrador.' }
  if (status === 429) return { title: 'Demasiados intentos', detail: 'Espera un momento y vuelve a intentarlo.' }
  if (status >= 500) return { title: 'Algo falló en el servidor', detail: error.response?.data?.message || 'Ya quedó registrado. Inténtalo de nuevo en un momento.' }
  return { title: 'No pudimos cargar esto', detail: error.response?.data?.message || `Error ${status}` }
}

export function reportRequestError(error, { silent = false } = {}) {
  if (silent) return
  const described = describeRequestError(error)
  if (!described) return
  const key = `${described.title}|${described.detail}`
  const now = Date.now()
  if (now - (lastShown.get(key) ?? 0) < REPEAT_AFTER_MS) return
  lastShown.set(key, now)
  window.dispatchEvent(new CustomEvent('app:request-error', { detail: described }))
}
