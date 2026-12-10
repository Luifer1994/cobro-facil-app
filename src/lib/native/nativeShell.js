import { App as CapacitorApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'
import { bindNativeExternalLinks } from '@/lib/native/externalLinks'
import { initLiveUpdate } from '@/lib/native/liveUpdate'

export const isNative = () => Capacitor.isNativePlatform()
const root = () => document.documentElement
let lastInsets = { top: 0, bottom: 0, left: 0, right: 0 }
let listenersBound = false

const readCssEnvInsets = () => {
  if (!document.body) return { top: 0, bottom: 0, left: 0, right: 0 }
  const probe = document.createElement('div')
  probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)'
  document.body.appendChild(probe)
  const cs = getComputedStyle(probe)
  const insets = { top: parseFloat(cs.paddingTop) || 0, bottom: parseFloat(cs.paddingBottom) || 0, left: parseFloat(cs.paddingLeft) || 0, right: parseFloat(cs.paddingRight) || 0 }
  document.body.removeChild(probe)
  return insets
}
const setInsetVars = ({ top = 0, bottom = 0, left = 0, right = 0 }) => {
  lastInsets = { top: Math.round(top), bottom: Math.round(bottom), left: Math.round(left), right: Math.round(right) }
  const el = root()
  const px = (v) => `${Math.max(0, Math.round(v))}px`
  el.style.setProperty('--safe-top', px(top))
  el.style.setProperty('--safe-bottom', px(bottom))
  el.style.setProperty('--safe-left', px(left))
  el.style.setProperty('--safe-right', px(right))
  el.style.setProperty('--toast-offset-top', `${Math.max(20, Math.round(top) + 12)}px`)
}
const applySafeArea = async (statusBar) => {
  const env = readCssEnvInsets()
  if (Capacitor.getPlatform() !== 'android') {
    if (!(env.top || env.bottom || env.left || env.right)) return false
    setInsetVars(env)
    return true
  }
  let statusBarHeight = 0
  try { statusBarHeight = Number((await statusBar?.getInfo())?.height) || 0 } catch { statusBarHeight = 0 }
  let top = Math.max(env.top, statusBarHeight)
  let bottom = env.bottom
  if (top < 16) top = lastInsets.top >= 16 ? lastInsets.top : 28
  if (bottom < 8) bottom = lastInsets.bottom >= 8 ? lastInsets.bottom : 16
  setInsetVars({ top, bottom, left: env.left, right: env.right })
  return true
}
export async function syncNativeStatusBar(isDark) {
  if (!isNative()) return
  try {
    await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light })
    await applySafeArea(StatusBar)
  } catch { /* sin plugin */ }
}
const bindNativeDevReload = () => {
  if (!import.meta.env.DEV || !isNative()) return
  import.meta.hot?.on('vite:beforeUpdate', () => window.location.reload())
  let generation = null
  const poll = async () => {
    try {
      const next = await fetch('/__dev_generation', { cache: 'no-store' }).then((r) => r.text())
      if (generation !== null && next !== generation) { window.location.reload(); return }
      generation = next
    } catch { /* vite aún no responde */ }
  }
  poll()
  window.setInterval(poll, 800)
}
export async function initNativeShell(router) {
  document.addEventListener('gesturestart', (event) => event.preventDefault(), { passive: false })
  if (!isNative()) {
    applySafeArea(null).catch(() => {})
    return
  }
  root().classList.add('capacitor', `platform-${Capacitor.getPlatform()}`)
  bindNativeExternalLinks()
  bindNativeDevReload()
  try { await StatusBar.setOverlaysWebView({ overlay: true }) } catch { /* plugin ausente */ }
  await applySafeArea(StatusBar)
  if (!listenersBound) {
    listenersBound = true
    const refresh = () => applySafeArea(StatusBar).catch(() => {})
    window.addEventListener('resize', refresh)
    window.addEventListener('orientationchange', refresh)
  }
  await syncNativeStatusBar(root().classList.contains('dark'))
  CapacitorApp.addListener('backButton', ({ canGoBack }) => {
    const path = router.currentRoute.value.path
    if (canGoBack && path !== '/' && path !== '/login') router.back()
    else CapacitorApp.exitApp()
  })
  initLiveUpdate().catch(() => {})
}
