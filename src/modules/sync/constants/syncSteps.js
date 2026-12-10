/** "Así funciona" de la pantalla Sincronización (docs/design-system: sin-conexion). */
export const SYNC_STEPS = [
  { title: 'Se guarda primero en el celular', meta: 'Cada pago lleva hora, ubicación y un código único.', state: 'done' },
  { title: 'Sube en orden al volver la señal', meta: 'Con la hora real del cobro, no la de subida.', state: 'done' },
  { title: 'Nunca se duplica', meta: 'Si un pago ya llegó, el servidor lo reconoce y no lo cuenta dos veces.', state: 'done' },
]

/** Días que el celular guarda pagos, visitas y gastos (PullChangesService::PAYMENTS_DAYS). */
export const LOCAL_DAYS = 60
