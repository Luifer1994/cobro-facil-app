import axios from 'axios'
import { resolveApiBaseUrl } from '@/lib/http/apiUrl'
import { isCentralUrl } from '@/lib/http/tenantRouting'
import { useAuthStore } from '@/modules/auth/store'

const apiBaseUrl = resolveApiBaseUrl()
// 25 s por defecto: con señal débil un pedido colgado no deja la pantalla cargando para siempre (la sincronización
// pone los suyos).
export const http = axios.create({ baseURL: apiBaseUrl, timeout: 25_000 })
/** Renovar la sesión: con espera larga, porque si la respuesta se pierde el token viejo ya no sirve. */
const REFRESH_TIMEOUT = 60_000
const tenantBase = () => `${apiBaseUrl}tenant/`

http.interceptors.request.use((config) => {
  const auth = useAuthStore()
  if (auth.token && !config.skipAuth) config.headers.Authorization = `Bearer ${auth.token}`
  const central = isCentralUrl(config.url ?? '')
  if (auth.tenantId && (!central || config.withTenant) && !config.skipTenant) {
    config.headers['X-Tenant-ID'] = auth.tenantId
    if (auth.activeRouteId && !config.headers['X-Route-ID']) config.headers['X-Route-ID'] = auth.activeRouteId
    config.baseURL = tenantBase()
  }
  return config
})

export async function refreshSession(token, tenantId) {
  const headers = { Authorization: `Bearer ${token}` }
  if (tenantId) headers['X-Tenant-ID'] = tenantId
  const { data } = await axios.post(`${apiBaseUrl}auth/refresh`, {}, { headers, timeout: REFRESH_TIMEOUT })
  return data
}

let refreshing = null
const endSession = () => {
  useAuthStore().logout()
  window.dispatchEvent(new CustomEvent('auth:unauthorized'))
}

http.interceptors.response.use(
  (response) => (response.config.rawResponse ? response : response.data),
  async (error) => {
    const request = error.config
    const url = request?.url ?? ''
    const signingIn = /^auth\/(login|validate-login)$/.test(url)
    if (error.response?.status === 403) window.dispatchEvent(new CustomEvent('auth:forbidden'))
    if (error.response?.status !== 401 || signingIn || !request || request.skipAuthRefresh) return Promise.reject(error)
    const auth = useAuthStore()
    if (request._retry || !auth.token) {
      endSession()
      return Promise.reject(error)
    }
    request._retry = true
    try {
      refreshing ??= refreshSession(auth.token, auth.tenantId).finally(() => { refreshing = null })
      const payload = await refreshing
      auth.applySession(payload.data)
      request.headers.Authorization = `Bearer ${auth.token}`
      return http(request)
    } catch (refreshError) {
      // Solo se cierra si el servidor dice que la sesión ya no vale. Sin señal o con el servidor caído (502 al desplegar,
      // 429) sigue abierta: en la calle no podría volver a entrar. Lo pendiente se renueva y sube al volver la conexión.
      if ([401, 403].includes(refreshError?.response?.status)) endSession()
      return Promise.reject(refreshError)
    }
  },
)
