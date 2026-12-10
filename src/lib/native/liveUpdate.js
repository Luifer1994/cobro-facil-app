import { App as CapacitorApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { LiveUpdate } from '@capawesome/capacitor-live-update'
const CHANNEL = 'production'
const SYNC_TIMEOUT_MS = 8000
const RESUME_CHECK_AFTER_MS = 10 * 60 * 1000
let backgroundSince = null
const withTimeout = (promise, ms) => Promise.race([
  promise,
  new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms)),
])
const isEnabled = () => Capacitor.isNativePlatform() && !!import.meta.env.VITE_CAPAWESOME_APP_ID
export async function checkForLiveUpdate() {
  if (!isEnabled()) return 'off'
  try {
    const result = await withTimeout(LiveUpdate.sync({ channel: CHANNEL }), SYNC_TIMEOUT_MS)
    if (!result?.nextBundleId) return 'latest'
    await LiveUpdate.reload()
    return 'updated'
  } catch { return 'error' }
}
export async function initLiveUpdate() {
  if (!isEnabled()) return
  try { await LiveUpdate.ready() } catch { /* build sin el plugin */ }
  checkForLiveUpdate()
  CapacitorApp.addListener('appStateChange', ({ isActive }) => {
    if (!isActive) { backgroundSince = Date.now(); return }
    const away = backgroundSince ? Date.now() - backgroundSince : 0
    backgroundSince = null
    if (away >= RESUME_CHECK_AFTER_MS) checkForLiveUpdate()
  })
}
