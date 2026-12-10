import { App as CapacitorApp } from '@capacitor/app'
import { Browser } from '@capacitor/browser'
import { Capacitor } from '@capacitor/core'
export function onAppReturn(callback) {
  const cleanups = []
  const onVisible = () => document.visibilityState === 'visible' && callback()
  document.addEventListener('visibilitychange', onVisible)
  cleanups.push(() => document.removeEventListener('visibilitychange', onVisible))
  if (Capacitor.isNativePlatform()) {
    const handles = [
      CapacitorApp.addListener('appStateChange', ({ isActive }) => isActive && callback()),
      Browser.addListener('browserFinished', () => callback()),
    ]
    cleanups.push(() => handles.forEach((h) => Promise.resolve(h).then((l) => l?.remove?.())))
  }
  return () => cleanups.forEach((fn) => fn())
}
