import { Capacitor } from '@capacitor/core'

const withSlash = (url) => (url.endsWith('/') ? url : `${url}/`)

/** Navegador y live reload usan VITE_API_URL. La app empaquetada usa VITE_NATIVE_API_URL. */
export function resolveApiBaseUrl() {
  const local = withSlash(import.meta.env.VITE_API_URL || '/api/')
  if (!Capacitor.isNativePlatform()) return local
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  if (/^https?:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) return local
  return withSlash(import.meta.env.VITE_NATIVE_API_URL || local)
}
