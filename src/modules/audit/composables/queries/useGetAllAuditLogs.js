import { computed } from 'vue'
import { usePagedQuery } from '@/composables/query'
import { isOnline } from '@/sync/network'
import { auditKeys } from '@/modules/audit/cache'
import { getAllAuditLogs } from '@/modules/audit/repositories'

/** La bitácora por páginas (en celular se juntan para el scroll infinito). Solo con señal. */
export const useGetAllAuditLogs = (params) => usePagedQuery({ queryKey: auditKeys.list, queryFn: getAllAuditLogs, params, enabled: computed(() => isOnline.value) })
