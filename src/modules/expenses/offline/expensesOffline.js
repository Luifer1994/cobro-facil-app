import { defineOfflineModule } from '@/sync/registry'

/** Tipos de comando de gastos (los mismos de CommandHandlers en el API). */
export const EXPENSE_COMMANDS = { create: 'expense.create' }

/** Gastos sin señal: bajan los recientes y las categorías (con sus topes); se registra un gasto con su soporte. */
export const expensesOffline = defineOfflineModule({
  name: 'expenses',
  tables: { expenses: 'id, recorded_at, expense_category_id, sync_version', expense_categories: 'id' },
  commands: {
    [EXPENSE_COMMANDS.create]: { title: 'Gasto', icon: 'icon-[solar--gas-station-linear]', creates: true, field: true },
  },
})
