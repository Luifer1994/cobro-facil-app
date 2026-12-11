import { App as CapacitorApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'
import { bindNativeExternalLinks } from '@/lib/native/externalLinks'
import { initLiveUpdate } from '@/lib/native/liveUpdate'

/**
 * Integración con el contenedor nativo (Capacitor), igual que Blyfast y Voy Pa Esa (probado en dispositivo).
 *
 * - Áreas seguras: escribe `--safe-top/bottom/left/right` en <html> (las usan la barra superior, el dock, las hojas y
 *   los modales). En iOS y web `env(safe-area-inset-*)` es confiable; en Android se completa con la altura de la barra
 *   de estado (StatusBar.getInfo), porque ahí `env()` puede dar 0. Nunca escribe un 0 sin confirmar: el CSS sigue
 *   cayendo a `env()` (main.css). Al reabrir la app, si todavía da 0, reintenta hasta tener un valor real.
 * - Barra de estado sobre la app (overlay) con el estilo del tema.
 * - Botón atrás de Android: navega hacia atrás y solo sale de la app en el inicio o el login.
 * - Enlaces externos con la app del sistema o el navegador interno.
 * - Recarga en desarrollo y actualizaciones en vivo.
 */
export const isNative = () => Capacitor.isNativePlatform()
const root = () => document.documentElement
const TOAST_GAP_PX = 12
const TOAST_MIN_PX = 20
let lastInsets = { top: 0, bottom: 0, left: 0, right: 0 }
let listenersBound = false

/** Lee el env(safe-area-*) real del WebView. */
const readCssEnvInsets = () => {
  if (!document.body) return { top: 0, bottom: 0, left: 0, right: 0 }
  const probe = document.createElement('div')
  probe.setAttribute('aria-hidden', 'true')
  probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)'
  document.body.appendChild(probe)
  const cs = getComputedStyle(probe)
  const insets = { top: parseFloat(cs.paddingTop) || 0, bottom: parseFloat(cs.paddingBottom) || 0, left: parseFloat(cs.paddingLeft) || 0, right: parseFloat(cs.paddingRight) || 0 }
  document.body.removeChild(probe)
  return insets
}

const setInsetVars = ({ top = 0, bottom = 0, left = 0, right = 0 }) => {
  const el = root()
  const px = (v) => `${Math.max(0, Math.round(v))}px`
  lastInsets = { top: Math.round(top), bottom: Math.round(bottom), left: Math.round(left), right: Math.round(right) }
  el.style.setProperty('--safe-top', px(top))
  el.style.setProperty('--safe-bottom', px(bottom))
  el.style.setProperty('--safe-left', px(left))
  el.style.setProperty('--safe-right', px(right))
  el.style.setProperty('--toast-offset-top', `${Math.max(TOAST_MIN_PX, Math.round(top) + TOAST_GAP_PX)}px`)
}

const androidTopFallback = () => Math.round(28 * (window.devicePixelRatio > 2.5 ? 1.15 : 1))

/** Mide notch, barra de estado e indicador de inicio. Devuelve si obtuvo un valor real. */
const applySafeArea = async (statusBar) => {
  const env = readCssEnvInsets()
  const gotEnv = env.top > 0 || env.bottom > 0 || env.left > 0 || env.right > 0
  if (Capacitor.getPlatform() !== 'android') {
    if (!gotEnv) return false
    setInsetVars(env)
    return true
  }
  let statusBarHeight = 0
  if (statusBar) {
    try {
      statusBarHeight = Number((await statusBar.getInfo())?.height) || 0
    } catch {
      statusBarHeight = 0
    }
  }
  let top = Math.max(env.top, statusBarHeight)
  let bottom = env.bottom
  if (top < 16) top = lastInsets.top >= 16 ? lastInsets.top : androidTopFallback()
  if (bottom < 8) bottom = lastInsets.bottom >= 8 ? lastInsets.bottom : 16
  setInsetVars({ top, bottom, left: env.left, right: env.right })
  return gotEnv || statusBarHeight > 0
}

/** Al reabrir la app, env() y getInfo() a veces siguen en 0: reintenta hasta tener un valor real. */
const pollSafeAreaUntilReady = (statusBar, attemptsLeft = 8) => {
  if (attemptsLeft <= 0) return
  setTimeout(async () => {
    const gotIt = await applySafeArea(statusBar).catch(() => false)
    if (!gotIt) pollSafeAreaUntilReady(statusBar, attemptsLeft - 1)
  }, 250)
}

const bindSafeAreaListeners = (statusBar) => {
  if (listenersBound) return
  listenersBound = true
  const refresh = () => applySafeArea(statusBar).catch(() => {})
  window.addEventListener('orientationchange', refresh)
  window.addEventListener('resize', refresh)
  window.visualViewport?.addEventListener('resize', refresh)
}

/** Una llamada nativa colgada no debe bloquear el arranque. */
const withTimeout = (promise, ms) => {
  promise.catch(() => {})
  return Promise.race([promise, new Promise((resolve) => setTimeout(resolve, ms))])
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

/** iOS hace zoom con pellizco aunque el viewport diga user-scalable=no. */
const disableIosPageZoom = () => {
  const block = (event) => event.preventDefault()
  document.addEventListener('gesturestart', block, { passive: false })
  document.addEventListener('gesturechange', block, { passive: false })
}

/** Estilo de la barra de estado según el tema (texto claro en oscuro y al revés). */
export async function syncNativeStatusBar(isDark) {
  if (!isNative()) return
  try {
    await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light })
    await applySafeArea(StatusBar)
  } catch { /* sin plugin */ }
}

export async function initNativeShell(router) {
  disableIosPageZoom()
  if (!isNative()) {
    applySafeArea(null).catch(() => {})
    bindSafeAreaListeners(null)
    return
  }
  root().classList.add('capacitor', `platform-${Capacitor.getPlatform()}`)
  bindNativeExternalLinks()
  bindNativeDevReload()

  await withTimeout((async () => {
    try { await StatusBar.setOverlaysWebView({ overlay: true }) } catch { /* plugin ausente */ }
    const gotIt = await applySafeArea(StatusBar)
    bindSafeAreaListeners(StatusBar)
    requestAnimationFrame(() => applySafeArea(StatusBar).catch(() => {}))
    setTimeout(() => applySafeArea(StatusBar).catch(() => {}), 350)
    if (!gotIt) pollSafeAreaUntilReady(StatusBar)
    await syncNativeStatusBar(root().classList.contains('dark'))
  })(), 2500)

  CapacitorApp.addListener('backButton', ({ canGoBack }) => {
    const path = router.currentRoute.value.path
    if (canGoBack && path !== '/' && path !== '/login') router.back()
    else CapacitorApp.exitApp()
  })
  initLiveUpdate().catch(() => {})
}
