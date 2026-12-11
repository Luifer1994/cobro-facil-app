import { defineOfflineModule } from '@/sync/registry'

/** Tipos de comando de créditos (los mismos de CommandHandlers en el API). */
export const LOAN_COMMANDS = { create: 'loan.create', renew: 'loan.renew' }

/** Créditos sin señal: bajan los de la ruta con sus cuotas; se presta y se renueva. */
export const loansOffline = defineOfflineModule({
  name: 'loans',
  tables: { loans: 'id, client_id, status, sync_version' },
  commands: {
    [LOAN_COMMANDS.create]: { title: 'Crédito nuevo', icon: 'icon-[solar--hand-money-linear]', creates: true, field: true },
    [LOAN_COMMANDS.renew]: { title: 'Renovación', icon: 'icon-[solar--refresh-circle-linear]', creates: true, field: true },
  },
})
