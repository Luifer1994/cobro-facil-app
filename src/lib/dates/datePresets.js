import { addDays, dateKey, parseDate } from '@/lib/loan'

// Atajos de los filtros de fecha (como Blyfast/Creaitozen): un toque en vez de abrir el calendario. `today` es el día del
// negocio ('YYYY-MM-DD'); la semana empieza el lunes. `range(today)` da { from, to } en días ('YYYY-MM-DD').
const monday = (day) => addDays(day, -((day.getDay() + 6) % 7))
const firstOfMonth = (day, shift = 0) => new Date(day.getFullYear(), day.getMonth() + shift, 1)

export const DATE_PRESETS = {
  today: { label: 'Hoy', range: (d) => [d, d] },
  yesterday: { label: 'Ayer', range: (d) => [addDays(d, -1), addDays(d, -1)] },
  week: { label: 'Esta semana', range: (d) => [monday(d), addDays(monday(d), 6)] },
  lastWeek: { label: 'Semana pasada', range: (d) => [addDays(monday(d), -7), addDays(monday(d), -1)] },
  last7: { label: 'Últimos 7 días', range: (d) => [addDays(d, -6), d] },
  last15: { label: 'Últimos 15 días', range: (d) => [addDays(d, -14), d] },
  last30: { label: 'Últimos 30 días', range: (d) => [addDays(d, -29), d] },
  month: { label: 'Este mes', range: (d) => [firstOfMonth(d), addDays(firstOfMonth(d, 1), -1)] },
  lastMonth: { label: 'Mes pasado', range: (d) => [firstOfMonth(d, -1), addDays(firstOfMonth(d), -1)] },
  year: { label: 'Este año', range: (d) => [new Date(d.getFullYear(), 0, 1), new Date(d.getFullYear(), 11, 31)] },
  next7: { label: 'Próximos 7 días', range: (d) => [d, addDays(d, 6)] },
  next30: { label: 'Próximos 30 días', range: (d) => [d, addDays(d, 29)] },
}

/** Para mirar hacia atrás (lo que pasó) y hacia adelante (lo que vence). */
export const PAST_PRESETS = ['today', 'yesterday', 'week', 'lastWeek', 'last7', 'last15', 'last30', 'month', 'lastMonth', 'year']
export const FUTURE_PRESETS = ['today', 'week', 'next7', 'next30', 'month', 'lastWeek', 'last30', 'lastMonth']

/** { from, to, preset } del atajo en el día dado. */
export function presetRange(preset, today) {
  const [from, to] = DATE_PRESETS[preset].range(parseDate(today))
  return { from: dateKey(from), to: dateKey(to), preset }
}

const short = (key) => parseDate(key).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })

/** "Últimos 7 días" o "3 dic – 10 dic" (un solo día: "3 dic"). */
export function rangeLabel(value) {
  if (!value?.from) return ''
  if (value.preset && DATE_PRESETS[value.preset]) return DATE_PRESETS[value.preset].label
  return value.from === value.to ? short(value.from) : `${short(value.from)} – ${short(value.to)}`
}
