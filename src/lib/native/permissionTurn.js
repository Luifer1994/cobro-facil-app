/**
 * Los cuadros de permisos del sistema, de a uno. Android descarta la segunda petición si ya hay un cuadro abierto (la
 * da por negada sin mostrarla): al entrar por primera vez se piden las notificaciones y la ubicación a la vez, y sin
 * turno la ruta no arrancaba hasta cerrar y abrir la app. Todo lo que muestre un cuadro de permisos pasa por aquí.
 */
let last = Promise.resolve()

export function inPermissionTurn(ask) {
  const turn = last.then(ask)
  last = turn.catch(() => {})
  return turn
}
