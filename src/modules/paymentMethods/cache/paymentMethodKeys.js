import { createQueryKeys } from '@/lib/query'

// ['payment-methods', 'list', filtros] · ['payment-methods', 'detail', id] · ['payment-methods', 'image', id, 'logo'|'qr', versión].
export const paymentMethodKeys = createQueryKeys('payment-methods', (all) => ({
  image: (id, image, version) => [...all, 'image', id, image, version],
}))
