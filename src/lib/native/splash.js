const MIN_MS = 700
const LEAVE_MS = 460
export const hideNativeSplash = () => window.Capacitor?.Plugins?.SplashScreen?.hide?.({ fadeOutDuration: 0 })
export const hideSplash = () => new Promise((resolve) => {
  const splash = document.getElementById('cf-splash')
  hideNativeSplash()
  if (!splash || splash.classList.contains('is-leaving')) return resolve()
  const wait = Math.max(0, MIN_MS - performance.now())
  setTimeout(() => {
    splash.classList.add('is-leaving')
    setTimeout(() => { splash.remove(); resolve() }, LEAVE_MS)
  }, wait)
})
