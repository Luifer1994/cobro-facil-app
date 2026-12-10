import { Capacitor } from '@capacitor/core'
import { Badge } from '@capawesome/capacitor-badge'
const isAvailable = () => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('Badge')
export async function setAppBadge(count) {
  if (!isAvailable()) return
  try {
    if (count > 0) await Badge.set({ count })
    else await Badge.clear()
  } catch { /* sin permiso de notificaciones */ }
}
