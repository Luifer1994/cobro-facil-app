import { createQueryKeys } from '@/lib/query'

// ['audit'] → ['audit', 'list', filtros] · ['audit', 'summary', filtros].
export const auditKeys = createQueryKeys('audit', (all) => ({ summary: (filters) => [...all, 'summary', filters] }))
