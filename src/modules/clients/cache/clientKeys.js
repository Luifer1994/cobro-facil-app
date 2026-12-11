import { createQueryKeys } from '@/lib/query'

// ['clients'] → ['clients', 'list', filtros] · ['clients', 'detail', id] · ['clients', 'document', cédula] · ['clients', 'pay-history', id].
export const clientKeys = createQueryKeys('clients', (all) => ({
  byDocument: (documentNumber) => [...all, 'document', documentNumber],
  payHistory: (id) => [...all, 'pay-history', String(id)],
}))
