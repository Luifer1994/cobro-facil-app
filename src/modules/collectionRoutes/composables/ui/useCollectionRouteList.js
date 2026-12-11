import { computed } from 'vue'
import { useListFilters, useListState } from '@/composables/data'
import { useGetAllCollectionRoutes } from '@/modules/collectionRoutes/composables/queries'
import { ROUTE_COLORS, ROUTE_COLUMNS, ROUTE_STATUS, ROUTE_STATUS_OPTIONS } from '@/modules/collectionRoutes/constants'
import { money } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'

const colorDot = (key) => (ROUTE_COLORS.find((color) => color.value === key) ?? ROUTE_COLORS[0]).dot

const capLabel = (value) => (value ? money(value) : 'Sin tope')

const collectorsLabel = (collectors = []) => {
  if (!collectors.length) return 'Sin cobrador'
  if (collectors.length === 1) return collectors[0].name
  return `${collectors[0].name} y ${collectors.length - 1} más`
}

/** Listado de rutas listo para AppPageHeader + AppDataView: búsqueda y filtro de estado. */
export const useCollectionRouteList = () => {
  const { filters, search, filtered, clearFilters } = useListFilters({ active: null })
  const { page, isLoading, isFetching } = useGetAllCollectionRoutes(filters)
  const state = useListState(filters, page)
  const canCreate = computed(() => validatePermissions('routes-create'))

  const rows = computed(() => (page.value?.items ?? []).map((route) => ({
    ...route,
    dot: colorDot(route.color),
    collectorsLabel: collectorsLabel(route.collectors),
    maxLoanLabel: capLabel(route.max_loan_amount),
    maxPortfolioLabel: capLabel(route.max_portfolio),
    status: route.is_active ? ROUTE_STATUS.active : ROUTE_STATUS.inactive,
    showTo: validatePermissions('routes-show') ? { name: 'routes-show', params: { id: route.id } } : null,
    editTo: { name: 'routes-edit', params: { id: route.id } },
  })))

  return {
    ...state,
    filters,
    search,
    filtered,
    clearFilters,
    isLoading,
    isFetching,
    rows,
    columns: ROUTE_COLUMNS,
    statusOptions: ROUTE_STATUS_OPTIONS,
    summary: computed(() => (state.total.value === 1 ? '1 ruta' : `${state.total.value} rutas`)),
    empty: computed(() => (filtered.value
      ? { title: 'Sin resultados', text: 'Ninguna ruta coincide con la búsqueda o el filtro.' }
      : { title: 'Aún no hay rutas', text: 'Crea la primera y asígnale sus cobradores.' })),
    headerAction: computed(() => (canCreate.value ? { label: 'Nueva ruta', to: { name: 'routes-create' } } : null)),
    canUpdate: computed(() => validatePermissions('routes-update')),
  }
}
