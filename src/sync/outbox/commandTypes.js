/**
 * Los tipos de comando (los mismos de App\Http\Modules\Sync\Support\CommandHandlers en el API) y cómo se muestran en la
 * pantalla Sincronización.
 */
export const COMMAND = {
  paymentCreate: 'payment.create',
  paymentNoPay: 'payment.no_pay',
  clientCreate: 'client.create',
  clientUpdate: 'client.update',
  clientLocate: 'client.locate',
  loanCreate: 'loan.create',
  loanRenew: 'loan.renew',
  expenseCreate: 'expense.create',
  visitNoteCreate: 'visit_note.create',
}

export const COMMAND_META = {
  [COMMAND.paymentCreate]: { title: 'Pago', icon: 'icon-[solar--wallet-money-linear]' },
  [COMMAND.paymentNoPay]: { title: 'No pagó', icon: 'icon-[solar--close-circle-linear]' },
  [COMMAND.clientCreate]: { title: 'Cliente nuevo', icon: 'icon-[solar--user-plus-rounded-linear]' },
  [COMMAND.clientUpdate]: { title: 'Cliente editado', icon: 'icon-[solar--user-id-linear]' },
  [COMMAND.clientLocate]: { title: 'Casa del cliente', icon: 'icon-[solar--map-point-linear]' },
  [COMMAND.loanCreate]: { title: 'Crédito nuevo', icon: 'icon-[solar--hand-money-linear]' },
  [COMMAND.loanRenew]: { title: 'Renovación', icon: 'icon-[solar--refresh-circle-linear]' },
  [COMMAND.expenseCreate]: { title: 'Gasto', icon: 'icon-[solar--gas-station-linear]' },
  [COMMAND.visitNoteCreate]: { title: 'Nota rápida', icon: 'icon-[solar--notes-linear]' },
}
