import { createQueryKeys } from '@/lib/query'

// ['clients'] → ['clients', 'list', filtros] · ['clients', 'detail', id] · ['clients', 'document', cédula].
export const clientKeys = createQueryKeys('clients', (all) => ({ byDocument: (documentNumber) => [...all, 'document', documentNumber] }))
