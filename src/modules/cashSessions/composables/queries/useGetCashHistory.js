import { usePagedQuery } from '@/composables/query'
import { cashSessionKeys } from '@/modules/cashSessions/cache'
import { getCashSessions } from '@/modules/cashSessions/repositories'

/** Historial de cajas liquidadas por páginas (necesita señal). `params`: { from, to, user_id, differences, page, limit }. */
export const useGetCashHistory = (params) => usePagedQuery({ queryKey: cashSessionKeys.list, queryFn: getCashSessions, params })
