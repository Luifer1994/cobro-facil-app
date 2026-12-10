# Trabajar sin señal (src/offline)

1. Toda acción del cobrador (pago, "no pagó", crédito nuevo, gasto) se guarda primero en IndexedDB con `uuid`, hora real y posición.
2. Con señal se envía de una vez; sin señal queda en cola. `AppSyncPill` muestra "Sin señal · 3 por subir" y `AppOfflineBanner` avisa arriba.
3. Al volver la señal (`online`), la cola se envía en orden con `Idempotency-Key: uuid`: el servidor nunca cuenta un pago dos veces.
4. La ruta del día (clientes, cuotas, saldos) se descarga al abrir la app y se guarda para 7 días (`networkMode: 'offlineFirst'`).
5. Si un envío choca con un cambio de la oficina (crédito anulado, cliente movido), queda en la cola marcado para revisión y el administrador lo ve.

```js
import { enqueue, useSyncQueue } from '@/offline';
await enqueue('payment', `loans/${id}/payments`, { amount, method, position });
const { label, pending, isOffline, flush } = useSyncQueue();
```
