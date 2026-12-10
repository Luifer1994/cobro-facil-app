import { toLocalDate } from '@/lib/utils/utils'
const pad = (n) => String(n).padStart(2, '0')
export const toApiDate = (date) => {
  if (!date) return undefined
  const d = toLocalDate(date)
  if (Number.isNaN(d.getTime())) return undefined
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
export const startOfToday = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}
export const formatLongDate = (date = new Date()) => {
  const d = toLocalDate(date)
  if (Number.isNaN(d.getTime())) return ''
  const text = d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })
  return text.charAt(0).toUpperCase() + text.slice(1)
}
export const greetingFor = (date = new Date()) => {
  const hour = toLocalDate(date).getHours()
  if (hour < 12) return 'Buenos días'
  if (hour < 19) return 'Buenas tardes'
  return 'Buenas noches'
}
export const formatDateTime = (date) => {
  if (!date) return ''
  const d = toLocalDate(date)
  if (Number.isNaN(d.getTime())) return ''
  const day = d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })
  const time = d.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' })
  return `${day} · ${time}`
}
