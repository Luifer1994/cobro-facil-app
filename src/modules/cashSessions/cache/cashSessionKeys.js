import { createQueryKeys } from '@/lib/query'

// ['cash-sessions'] → board(fecha) · detail(id) · list(filtros).
export const cashSessionKeys = createQueryKeys('cash-sessions', (all) => ({
  board: (date) => [...all, 'board', String(date ?? 'today')],
  list: (params = {}) => [...all, 'list', params],
}))
