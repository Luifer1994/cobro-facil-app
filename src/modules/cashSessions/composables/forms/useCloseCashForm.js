import { computed, ref, toValue, watch } from 'vue'
import { useCloseCashSession } from '@/modules/cashSessions/composables/mutations'
import { money } from '@/lib/format'

/**
 * Liquidar cuenta por cuenta (efectivo y sus cuentas personales): lo que debería tener, lo que tiene (contado o según la
 * app del banco), lo que entrega (en mano o transfiriendo a una cuenta del negocio, p. ej. el Nequi del dueño) y lo que
 * le queda, que pasa como base de la siguiente caja en esa cuenta. Si alguna cuenta no cuadra pide una nota.
 * `session`: ref de la caja abierta (con `totals.accounts` en vivo).
 */
export const useCloseCashForm = (session, { onClosed } = {}) => {
  const rows = ref([])
  const note = ref('')
  const { save, isPending, errors } = useCloseCashSession({ onSaved: (closed) => onClosed?.(closed) })

  // Las filas se arman una vez por caja; si la cuenta en vivo cambia, solo se actualiza lo que debería tener.
  let loadedFor = null
  watch(() => toValue(session), (value) => {
    const accounts = value?.status === 'open' ? value.totals?.accounts ?? [] : []
    if (value?.id !== loadedFor) {
      loadedFor = value?.id ?? null
      rows.value = accounts.map((account) => ({
        id: account.payment_method_id, name: account.name, isCash: !!account.is_system, logo: account.logo_url ?? null,
        expected: account.expected, counted: null, delivered: null, deliveredTo: null, touched: false,
      }))
      return
    }
    for (const account of accounts) {
      const row = rows.value.find((item) => item.id === account.payment_method_id)
      if (row) row.expected = account.expected
      else rows.value.push({ id: account.payment_method_id, name: account.name, isCash: !!account.is_system, logo: account.logo_url ?? null, expected: account.expected, counted: null, delivered: null, deliveredTo: null, touched: false })
    }
  }, { immediate: true })

  // Mientras no lo cambie a mano, entrega todo lo que tiene.
  watch(() => rows.value.map((row) => row.counted), () => {
    for (const row of rows.value) if (!row.touched) row.delivered = row.counted
  })

  const filled = computed(() => rows.value.length > 0 && rows.value.every((row) => row.counted !== null && row.counted !== undefined))
  const totalDifference = computed(() => rows.value.reduce((sum, row) => sum + ((row.counted ?? 0) - row.expected), 0))
  const anyOff = computed(() => rows.value.some((row) => row.counted !== null && row.counted !== undefined && row.counted !== row.expected))
  const overDelivered = computed(() => rows.value.find((row) => (row.delivered ?? 0) > (row.counted ?? 0)))

  return {
    closeRows: computed(() => rows.value.map((row) => {
      const has = row.counted !== null && row.counted !== undefined
      const diff = has ? row.counted - row.expected : null
      // `row` es lo que se edita (tiene, entrega, a dónde); lo demás son rótulos.
      return {
        row,
        id: row.id,
        name: row.name,
        logo: row.logo,
        isCash: row.isCash,
        expectedLabel: money(row.expected),
        diffBadge: diff === null ? null : diff === 0 ? { label: 'Cuadra', tone: 'success' } : { label: diff < 0 ? `Faltan ${money(-diff)}` : `Sobran ${money(diff)}`, tone: diff < 0 ? 'danger' : 'warning' },
        keptLabel: has ? money(Math.max(0, (row.counted ?? 0) - (row.delivered ?? 0))) : '',
      }
    })),
    closeNote: note,
    difference: computed(() => {
      if (!filled.value) return null
      if (!anyOff.value) return { tone: 'success', title: 'Cuadra', text: 'Tiene en cada cuenta exactamente lo que debía.' }
      const value = totalDifference.value
      return value < 0
        ? { tone: 'danger', title: `Faltan ${money(-value)}`, text: 'Escribe en la nota qué pasó (p. ej. lo repone mañana).' }
        : { tone: 'warning', title: value ? `Sobran ${money(value)}` : 'No cuadra cuenta por cuenta', text: 'Revisa si falta registrar un pago, un gasto o una recarga, y anótalo.' }
    }),
    overDelivered: computed(() => (overDelivered.value ? `En ${overDelivered.value.name} no puede entregar más de lo que tiene.` : '')),
    closeError: (key) => (errors.value?.[key] ? [].concat(errors.value[key])[0] : ''),
    canClose: computed(() => filled.value && !overDelivered.value && (!anyOff.value || note.value.trim().length > 2)),
    closing: isPending,
    saveClose: () => save({
      id: toValue(session).id,
      accounts: rows.value.map((row) => ({ payment_method_id: row.id, counted: row.counted ?? 0, delivered: row.delivered ?? 0, delivered_to_id: row.deliveredTo || null })),
      note: note.value.trim() || null,
    }),
  }
}
