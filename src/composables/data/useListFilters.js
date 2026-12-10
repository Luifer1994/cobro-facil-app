import { computed, reactive, ref, watch } from 'vue'
import { debounce } from '@/lib/utils'

const isSet = (value) => value !== null && value !== undefined && value !== ''

/**
 * Estado de los filtros de un listado. `extra` son los filtros propios del módulo con su valor
 * inicial (`{ role_id: null, active: null }`; null = "Todos"). `filters` es lo que se manda al API:
 * { page, limit, search, ...extra }. El buscador (`search`) espera 300 ms antes de pedir y cambiar
 * un filtro vuelve a la página 1. `filtered` prende "Limpiar filtros" en AppDataView.
 */
export const useListFilters = (extra = {}, { limit = 10 } = {}) => {
  const initial = { ...extra }
  const keys = Object.keys(initial)
  const filters = reactive({ page: 1, limit, search: '', ...initial })
  const search = ref('')

  watch(search, debounce((value) => { filters.search = value.trim() }, 300))
  watch(() => [filters.search, ...keys.map((key) => filters[key])], () => { filters.page = 1 })

  const filtered = computed(() => !!search.value.trim() || keys.some((key) => isSet(filters[key]) && filters[key] !== initial[key]))
  const clearFilters = () => {
    search.value = ''
    keys.forEach((key) => { filters[key] = initial[key] })
  }

  return { filters, search, filtered, clearFilters }
}
