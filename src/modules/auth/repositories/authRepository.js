import { http } from '@/lib/http'

export const validateLogin = (login) => http.post('auth/validate-login', { login }, { skipAuth: true })
export const login = (payload) => http.post('auth/login', payload, { skipAuth: true })
export const getSession = () => http.get('auth/me', { withTenant: true })
export const logout = () => http.post('auth/logout', {}, { skipAuthRefresh: true })
