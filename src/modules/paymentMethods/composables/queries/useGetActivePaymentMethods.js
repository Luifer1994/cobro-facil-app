import { useLocalQuery } from '@/sync/composables'
import { readActivePaymentMethods } from '@/modules/paymentMethods/local'

/** Medios de pago activos desde la base del celular (sirve sin señal): para decir con qué se pagó un gasto. */
export const useGetActivePaymentMethods = () => useLocalQuery(readActivePaymentMethods)
