import { defineOfflineModule } from '@/sync/registry'

/** Tipos de comando de cobros (los mismos de CommandHandlers en el API). */
export const PAYMENT_COMMANDS = { create: 'payment.create', noPay: 'payment.no_pay', visitNote: 'visit_note.create' }

/** Cobros sin señal: bajan los pagos y visitas recientes de la ruta y las notas rápidas; se cobra y se marca "no pagó". */
export const paymentsOffline = defineOfflineModule({
  name: 'payments',
  tables: {
    payments: 'id, loan_id, client_id, recorded_at, sync_version',
    visits: 'id, loan_id, recorded_at, sync_version',
    visit_notes: 'id',
  },
  commands: {
    [PAYMENT_COMMANDS.create]: { title: 'Pago', icon: 'icon-[solar--wallet-money-linear]', creates: true, field: true },
    [PAYMENT_COMMANDS.noPay]: { title: 'No pagó', icon: 'icon-[solar--close-circle-linear]', creates: true, field: true },
    [PAYMENT_COMMANDS.visitNote]: { title: 'Nota rápida', icon: 'icon-[solar--notes-linear]', creates: true },
  },
})
