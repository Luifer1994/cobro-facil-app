import { computed, ref } from 'vue'
import { useListFilters, useListState } from '@/composables/data'
import { useGetCashBoard, useGetCashHistory } from '@/modules/cashSessions/composables/queries'
import { CASH_HISTORY_COLUMNS } from '@/modules/cashSessions/constants'
import { PAST_PRESETS, presetRange } from '@/lib/dates'
import { dateKey } from '@/lib/loan'
import { money, time } from '@/lib/format'

const dayOf = (iso) => new Date(iso).toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' })

/**
 * Historial de liquidaciones: cada caja cerrada con lo que debía entregar, lo que entregó y si cuadró. Filtros: rango de
 * fechas con atajos (por defecto los últimos 30 días), la persona y "solo con diferencia".
 */
export const useCashHistory = () => {
  const today = dateKey(new Date())
  const initial = presetRange('last30', today)
  const { filters, filtered, clearFilters } = useListFilters({ from: initial.from, to: initial.to, user_id: null, differences: null })
  const preset = ref('last30')
  const { page, isLoading, isFetching } = useGetCashHistory(filters)
  const state = useListState(filters, page)
  // Las personas que puede ver: las del tablero de hoy.
  const { board } = useGetCashBoard(today)

  return {
    ...state,
    filters,
    filtered,
    clearFilters: () => { clearFilters(); preset.value = 'last30' },
    isLoading,
    isFetching,
    today,
    presets: PAST_PRESETS,
    range: computed({
      get: () => (filters.from ? { from: filters.from, to: filters.to, preset: preset.value } : null),
      set: (value) => {
        const next = value ?? initial
        preset.value = value ? value.preset ?? null : 'last30'
        filters.from = next.from
        filters.to = next.to
      },
    }),
    people: computed(() => [{ label: 'Todas las personas', value: null }, ...(board.value?.rows ?? []).map((row) => ({ label: row.name, value: row.user_id }))]),
    onlyDifferences: computed({ get: () => !!filters.differences, set: (value) => { filters.differences = value ? 1 : null } }),
    columns: CASH_HISTORY_COLUMNS,
    rows: computed(() => (page.value?.items ?? []).map((session) => ({
      ...session,
      collector: session.collector?.name ?? '',
      dayLabel: dayOf(session.opened_at),
      hours: `${time(session.opened_at)} – ${session.closed_at ? time(session.closed_at) : 'abierta'}`,
      expectedLabel: money(session.expected_cash ?? 0),
      countedLabel: session.counted_cash == null ? '—' : money(session.counted_cash),
      badge: session.status === 'open'
        ? { label: 'Abierta', tone: 'info' }
        : session.difference === 0 ? { label: 'Cuadró', tone: 'success' } : { label: session.difference < 0 ? `Faltaron ${money(-session.difference)}` : `Sobraron ${money(session.difference)}`, tone: 'danger' },
      note: session.close_note ?? '',
      to: { name: 'settlement-show', params: { id: session.id } },
    }))),
    summaryLabel: computed(() => (state.total.value === 1 ? '1 caja' : `${state.total.value} cajas`)),
  }
}
