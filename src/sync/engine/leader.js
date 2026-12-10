/**
 * Un solo motor a la vez aunque la app esté abierta en dos pestañas: el que tiene el candado sincroniza, el otro
 * no hace nada (sus pantallas igual se enteran porque leen la misma base). Sin Web Locks, corre directo.
 */
export async function withLeader(task) {
  if (typeof navigator === 'undefined' || !navigator.locks?.request) return task()
  return navigator.locks.request('cobro-facil-sync', { ifAvailable: true }, (lock) => (lock ? task() : null))
}
