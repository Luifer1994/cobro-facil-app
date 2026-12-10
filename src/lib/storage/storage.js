export function storageGet(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw === null ? fallback : raw
  } catch {
    return fallback
  }
}

export function storageSet(key, value) {
  try { window.localStorage.setItem(key, value) } catch { /* modo privado */ }
}

export function storageRemove(key) {
  try { window.localStorage.removeItem(key) } catch { /* modo privado */ }
}
