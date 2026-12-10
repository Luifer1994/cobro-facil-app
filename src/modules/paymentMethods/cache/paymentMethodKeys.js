import { createQueryKeys } from '@/lib/query'

// ['payment-methods', 'list', filtros] · ['payment-methods', 'detail', id].
export const paymentMethodKeys = createQueryKeys('payment-methods')
