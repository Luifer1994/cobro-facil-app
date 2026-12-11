import { computed, toValue } from 'vue'
import { keepPreviousData, useQuery } from '@tanstack/vue-query'
import { isOnline } from '@/sync/network'
import { auditKeys } from '@/modules/audit/cache'
import { getAuditSummary } from '@/modules/audit/repositories'

/** Conteos por categoría y personas para los filtros de la bitácora. `params`: los filtros (getter), sin la categoría. */
export const useGetAuditSummary = (params) => {
  const { data } = useQuery({
    queryKey: computed(() => auditKeys.summary(toValue(params))),
    queryFn: () => getAuditSummary(toValue(params)),
    enabled: computed(() => isOnline.value),
    placeholderData: keepPreviousData,
  })
  return { summary: data }
}
