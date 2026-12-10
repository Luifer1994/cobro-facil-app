import { http } from '@/lib/http'

export const validateLogin = (login) => http.post('auth/validate-login', { login }, { skipAuth: true })
export const login = (payload) => http.post('auth/login', payload, { skipAuth: true })
export const getSession = () => http.get('auth/me', { withTenant: true })
export const logout = () => http.post('auth/logout', {}, { skipAuthRefresh: true })
/** Este celular recibe las notificaciones de la sesión del negocio (token de Firebase). */
export const registerDevice = (payload) => http.post('auth/devices', payload, { withTenant: true })
/** Deja de recibirlas: se llama antes de cerrar sesión, con el token aún vigente. */
export const removeDevice = (token) => http.post('auth/devices/remove', { token }, { withTenant: true, skipAuthRefresh: true })
