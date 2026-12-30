// Lo que se dibuja como marcador sobre el mapa real: paradas, cobradores y "yo". Solo arma el elemento; quién lo pone,
// lo mueve o escucha el toque es useMapCanvas.

const COLOR_TOKEN = { 'al-dia': '--primary', atrasado: '--warning', mora: '--danger', done: '--map-done', 'no-pago': '--map-done' }

/** El valor actual de un token de color (cambia con el tema). */
export const themeToken = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()
/** Ya se pasó por ahí: cobrado o no pagó. */
export const isVisited = (state) => state === 'done' || state === 'no-pago'
const fillOf = (stop) => themeToken(stop.color || (COLOR_TOKEN[stop.estado] ?? '--primary'))

const node = (tag, className, { text, background } = {}) => {
  const element = document.createElement(tag)
  element.className = className
  if (tag === 'button') element.type = 'button'
  if (text !== undefined) element.textContent = text
  if (background) element.style.background = background
  return element
}

const dotClass = (on, visited, small) => [
  'relative grid place-items-center rounded-full font-bold text-white shadow-pop transition-transform',
  small && !on ? 'size-5 border-2 border-card text-[10px]' : 'border-[3px] border-card',
  on ? 'z-10 size-11 text-sm ring-4 ring-foreground/25' : small ? '' : visited ? 'size-6 text-[11px] opacity-90' : 'z-[1] size-8 text-xs',
].join(' ')

/** Parada. `arrived`: llegó a la casa del cliente (a ~50 m), con ondas que salen de ella hasta que cobra o se aleja. */
export function stopMarker(stop, { selected = false, arrived = false } = {}) {
  const background = fillOf(stop)
  const dot = node('button', dotClass(selected, isVisited(stop.estado), stop.small), { background })
  if (arrived) {
    ['', 'cf-wave--late'].forEach((late) => dot.append(node('span', `cf-wave ${late} pointer-events-none absolute inset-0 rounded-full`, { background })))
  }
  dot.append(node('span', 'relative', { text: stop.label ?? '' }))
  dot.setAttribute('aria-label', stop.title ?? `Parada ${stop.label}`)
  return dot
}

/**
 * Cobrador: pin en forma de gota del color de su ruta con sus iniciales (la punta queda en su posición), encima su nombre
 * con un punto verde si está en vivo (gris sin señal) y debajo un pulso en el suelo. `subtitle`: "hace 2 min".
 */
export function personMarker(person, { selected = false } = {}) {
  const background = fillOf(person)
  const wrap = node('button', 'flex flex-col items-center')
  wrap.style.zIndex = selected ? '7' : '5'
  wrap.setAttribute('aria-label', person.title ?? person.name ?? 'Cobrador')

  const tag = node('span', 'mb-1 flex max-w-60 items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-[11px] font-bold leading-none text-foreground shadow-pop')
  tag.append(node('i', `size-2 shrink-0 rounded-full ${person.live ? 'bg-success' : 'bg-muted-foreground'}`), node('span', 'truncate', { text: person.name ?? person.title ?? '' }))
  if (person.subtitle) tag.append(node('span', 'shrink-0 font-semibold text-muted-foreground', { text: person.subtitle }))

  // Gota: un cuadrado con tres esquinas redondas girado 45°; las iniciales vuelven a quedar derechas.
  const pin = node('span', `grid size-11 -rotate-45 place-items-center rounded-[50%_50%_50%_0] border-[3px] border-white shadow-pop ${selected ? 'ring-4 ring-foreground/30' : ''}`, { background })
  pin.append(node('span', 'rotate-45 text-sm font-extrabold text-white', { text: person.label ?? '' }))

  const ground = node('span', 'relative mt-0.5 size-2.5 rounded-full border-2 border-white', { background })
  if (person.live) ground.append(node('span', 'pointer-events-none absolute -inset-3 animate-ping rounded-full opacity-50', { background }))

  wrap.append(tag, pin, ground)
  return wrap
}

/** Yo: un punto azul; navegando, una flecha acostada sobre el mapa que apunta hacia donde va. */
export function meMarker(navigating = false) {
  const me = node('span', navigating ? 'grid size-11 place-items-center rounded-full bg-info/20' : 'block size-4 rounded-full border-[3px] border-white bg-info shadow-[0_0_0_10px_color-mix(in_srgb,var(--info)_18%,transparent)]')
  me.setAttribute('aria-label', 'Tu ubicación')
  if (navigating) me.innerHTML = '<svg viewBox="0 0 24 24" class="size-8 drop-shadow"><path d="M12 2.5 20 21l-8-4.2L4 21z" fill="var(--info)" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>'
  return me
}
