import { AppLauncher } from '@capacitor/app-launcher'
import { Browser } from '@capacitor/browser'
import { Capacitor } from '@capacitor/core'

const SYSTEM_APP_HOSTS = ['wa.me', 'api.whatsapp.com', 'maps.google.com', 'maps.apple.com', 'waze.com', 'www.waze.com']
const isSystemAppUrl = (url) => {
  if (!/^https?:/i.test(url)) return true
  try {
    const { host, pathname } = new URL(url)
    return SYSTEM_APP_HOSTS.includes(host) || (host.endsWith('google.com') && pathname.startsWith('/maps'))
  } catch { return false }
}
export const isExternalUrl = (url) => {
  if (!url || url.startsWith('#') || url.startsWith('blob:') || url.startsWith('data:')) return false
  try { return new URL(url, window.location.href).origin !== window.location.origin } catch { return false }
}
export async function openExternal(url) {
  if (!url) return
  if (!Capacitor.isNativePlatform()) { window.open(url, '_blank', 'noopener'); return }
  try {
    if (isSystemAppUrl(url)) await AppLauncher.openUrl({ url })
    else await Browser.open({ url })
  } catch { window.location.href = url }
}
let bound = false
export function bindNativeExternalLinks() {
  if (bound || !Capacitor.isNativePlatform()) return
  bound = true
  const nativeOpen = window.open.bind(window)
  window.open = (url, ...rest) => {
    const href = url ? String(url) : ''
    if (href && isExternalUrl(href)) { openExternal(new URL(href, window.location.href).href); return null }
    return nativeOpen(url, ...rest)
  }
  document.addEventListener('click', (event) => {
    const link = event.target?.closest?.('a[href]')
    if (!link || link.hasAttribute('download')) return
    if (!isExternalUrl(link.getAttribute('href'))) return
    event.preventDefault()
    openExternal(link.href)
  }, true)
}
