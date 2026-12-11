import { computed, ref } from 'vue'
import { useListFilters, useListState } from '@/composables/data'
import { useAuthStore } from '@/modules/auth/store'
import { useGetAllAuditLogs, useGetAuditSummary } from '@/modules/audit/composables/queries'
import { useGetCollectionRouteOptions } from '@/modules/collectionRoutes/composables'
import { AUDIT_ACTION_STYLE, AUDIT_CATEGORY_STYLE, AUDIT_COLUMNS, AUDIT_SUBJECT_ROUTES, AUDIT_VIA_OPTIONS } from '@/modules/audit/constants'
import { PAST_PRESETS, rangeLabel } from '@/lib/dates'
import { dateKey } from '@/lib/loan'
import { number, time } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'

const dayLabel = (iso, today) => {
  const key = dateKey(new Date(iso))
  if (key === today) return 'Hoy'
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  if (key === dateKey(yesterday)) return 'Ayer'
  return new Date(iso).toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '')
}

/**
 * La bitácora (docs/design-system: auditoria): todo lo que pasó, quién, cuándo y por qué; nada se borra.
 * Filtros: tipo (chips con cuántos hay), búsqueda, fecha (atajos o rango), persona, ruta y origen (con señal, sin señal,
 * automático). Por páginas en escritorio y con scroll infinito en celular. Solo con señal; solo para quien administra.
 * Cada movimiento sobre un crédito, cliente, pago, ruta o usuario abre esa pantalla.
 */
export const useAuditLog = () => {
  const auth = useAuthStore()
  const today = dateKey(new Date())
  const { filters, search, filtered, clearFilters } = useListFilters({ category: null, user_id: null, route_id: null, from: null, to: null, via: null }, { limit: 20 })
  const preset = ref(null)
  const { page, isLoading, isFetching } = useGetAllAuditLogs(filters)
  const state = useListState(filters, page, { layout: 'list' })
  // Los conteos de los chips: con los mismos filtros, menos el tipo.
  const { summary } = useGetAuditSummary(() => Object.fromEntries(Object.entries({ ...filters, page: undefined, limit: undefined, category: undefined }).filter(([, value]) => value !== null && value !== undefined && value !== '')))
  const inTenant = computed(() => auth.hasTenant)
  const { options: routeOptions } = useGetCollectionRouteOptions(inTenant)

  const subjectTo = (row) => {
    const target = row.subject && AUDIT_SUBJECT_ROUTES[row.subject.type]
    if (!target || !validatePermissions(target.permission)) return null
    if (target.name.startsWith('routes-') || target.name.startsWith('payments-') || target.name.startsWith('loans-') || target.name.startsWith('clients-')) {
      if (!inTenant.value) return null
    }
    return { name: target.name, params: { id: row.subject.id }, query: { from: '/audit' } }
  }

  const rows = computed(() => (page.value?.items ?? []).map((row) => {
    const style = AUDIT_ACTION_STYLE[row.action] ?? AUDIT_CATEGORY_STYLE[row.category] ?? { icon: 'icon-[solar--history-linear]', tone: 'neutral' }
    const received = row.received_at ? time(row.received_at) : ''
    return {
      ...row,
      ...style,
      who: row.user?.name ?? 'Automático',
      day: dayLabel(row.occurred_at, today),
      hour: time(row.occurred_at),
      when: `${dayLabel(row.occurred_at, today)} · ${time(row.occurred_at)}`,
      origin: row.via === 'sync' ? { label: `Sin señal · subió ${received}`, tone: 'info' } : row.via === 'system' ? { label: 'Automático', tone: 'neutral' } : null,
      changeList: row.changes && !Array.isArray(row.changes) && !('added' in row.changes)
        ? Object.values(row.changes).filter((change) => change?.label).map((change) => ({ label: change.label, from: change.from, to: change.to }))
        : [],
      to: subjectTo(row),
    }
  }))

  return {
    ...state,
    filters,
    search,
    filtered,
    clearFilters: () => { clearFilters(); preset.value = null },
    isLoading,
    isFetching,
    rows,
    columns: AUDIT_COLUMNS,
    today,
    presets: PAST_PRESETS,
    period: computed({
      get: () => (filters.from ? { from: filters.from, to: filters.to, preset: preset.value } : null),
      set: (value) => {
        preset.value = value?.preset ?? null
        filters.from = value?.from ?? null
        filters.to = value?.to ?? null
      },
    }),
    categoryChips: computed(() => [
      { value: null, label: 'Todo', count: summary.value?.total },
      ...(summary.value?.categories ?? []).map((item) => ({ value: item.key, label: item.label, count: item.total })),
    ]),
    setCategory: (value) => { filters.category = value },
    peopleOptions: computed(() => [{ label: 'Todas las personas', value: null }, ...(summary.value?.people ?? []).map((person) => ({ label: person.name, value: person.id }))]),
    routeOptions: computed(() => (inTenant.value ? [{ label: 'Todas las rutas', value: null }, ...(routeOptions.value ?? [])] : [])),
    viaOptions: AUDIT_VIA_OPTIONS,
    eyebrow: computed(() => (summary.value ? `Hoy · ${number(summary.value.today)} ${summary.value.today === 1 ? 'movimiento' : 'movimientos'}` : 'Bitácora')),
    summaryLabel: computed(() => {
      const total = state.total.value
      const label = `${number(total)} ${total === 1 ? 'movimiento' : 'movimientos'}`
      return filters.from ? `${label} · ${rangeLabel({ from: filters.from, to: filters.to, preset: preset.value }).toLowerCase()}` : label
    }),
    empty: computed(() => (filtered.value
      ? { title: 'Nada con estos filtros', text: 'Cambia el tipo, la fecha o la persona.' }
      : { title: 'Aún no hay movimientos', text: 'Cada cobro, crédito, anulación y cambio de configuración queda aquí.' })),
  }
}
