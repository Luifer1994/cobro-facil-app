import { computed, ref, toValue } from 'vue'
import { useCloseCashSession } from '@/modules/cashSessions/composables/mutations'
import { money } from '@/lib/format'

/**
 * Liquidar: el efectivo que entregó (se cuenta a mano, sin billetes en la app), la diferencia en vivo contra lo que debe
 * entregar y una nota obligatoria si no cuadra. `session`: ref de la caja abierta.
 */
export const useCloseCashForm = (session, { onClosed } = {}) => {
  const counted = ref(null)
  const note = ref('')
  const { save, isPending, errors } = useCloseCashSession({ onSaved: (closed) => onClosed?.(closed) })

  const difference = computed(() => (counted.value === null || counted.value === undefined ? null : counted.value - (toValue(session)?.expected_cash ?? 0)))

  return {
    counted,
    closeNote: note,
    difference: computed(() => {
      const value = difference.value
      if (value === null) return null
      if (value === 0) return { tone: 'success', title: 'Cuadra', text: 'Entregó exactamente lo que debía.' }
      return value < 0
        ? { tone: 'danger', title: `Faltan ${money(-value)}`, text: 'Escribe en la nota qué pasó (p. ej. lo repone mañana).' }
        : { tone: 'warning', title: `Sobran ${money(value)}`, text: 'Revisa si falta registrar un pago o un gasto, y anótalo.' }
    }),
    closeError: (key) => (errors.value?.[key] ? [].concat(errors.value[key])[0] : ''),
    canClose: computed(() => difference.value !== null && (difference.value === 0 || note.value.trim().length > 2)),
    closing: isPending,
    saveClose: () => save({ id: toValue(session).id, counted_cash: counted.value ?? 0, note: note.value.trim() || null }),
  }
}
