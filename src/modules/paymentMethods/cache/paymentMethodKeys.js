import { createQueryKeys } from '@/lib/query'

// ['payment-methods', 'list', filtros] · ['payment-methods', 'qr', id, versión].
export const paymentMethodKeys = createQueryKeys('payment-methods', (all) => ({
  qr: (id, version) => [...all, 'qr', id, version],
}))
