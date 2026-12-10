import { http } from '@/lib/http'

export const validateLoginEmail = (email) => http.post('auth/validate-email', { email }, { skipAuth: true })
export const login = (payload) => http.post('auth/login', payload, { skipAuth: true })
export const logout = () => http.post('auth/logout', {}, { skipAuthRefresh: true })
