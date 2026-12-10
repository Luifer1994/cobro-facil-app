import { createQueryKeys } from '@/lib/query'

// ['loans'] → list · detail · ['loans', 'summary'] · ['loans', 'context'] · ['loans', 'client', id].
// Al cambiar de ruta se vacía toda la caché, así que no hace falta la ruta en la key.
export const loanKeys = createQueryKeys('loans', (all) => ({
  summary: () => [...all, 'summary'],
  context: () => [...all, 'context'],
  byClient: (clientId) => [...all, 'client', String(clientId)],
}))
