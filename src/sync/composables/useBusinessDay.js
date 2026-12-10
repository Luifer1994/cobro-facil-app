import { onScopeDispose, ref } from 'vue'
import { dateKey } from '@/lib/loan'

/** El día de hoy (Y-m-d, hora del celular) que cambia solo a medianoche: las consultas locales se recalculan. */
export const useBusinessDay = () => {
  const today = ref(dateKey(new Date()))
  const timer = setInterval(() => {
    const now = dateKey(new Date())
    if (now !== today.value) today.value = now
  }, 60_000)
  onScopeDispose(() => clearInterval(timer))
  return today
}
