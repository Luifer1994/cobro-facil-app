import { defineOfflineModule } from '@/sync/registry'

/** Medios de pago sin señal: bajan para cobrar, prestar y gastar (los del negocio y las cuentas de cada persona). */
export const paymentMethodsOffline = defineOfflineModule({ name: 'paymentMethods', tables: { payment_methods: 'id' } })
