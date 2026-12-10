export const VIEWPORT_MARGIN = 8
export function keepInViewport(el, margin = VIEWPORT_MARGIN) {
  if (!el?.isConnected) return
  const rect = el.getBoundingClientRect()
  const width = document.documentElement.clientWidth
  let dx = 0
  if (rect.right > width - margin) dx = width - margin - rect.right
  if (rect.left + dx < margin) dx = margin - rect.left
  if (!dx) return
  const left = parseFloat(getComputedStyle(el).left) || 0
  el.style.left = `${left + dx}px`
}
