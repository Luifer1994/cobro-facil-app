// Cola sin conexión del cobrador.
// Todo lo que hace en la calle (pagos, visitas "no pagó", créditos nuevos, gastos) se guarda PRIMERO aquí,
// en IndexedDB, con un uuid y la hora real. Cuando hay señal se envía en orden; el backend usa el uuid
// como llave de idempotencia (header Idempotency-Key), así un reintento nunca cuenta un pago dos veces.
import { ref } from 'vue';
import { http } from '@/lib/http';

const DB = 'cobrofacil';
const STORE = 'queue';
let dbPromise;

function openDb() {
    dbPromise ??= new Promise((resolve, reject) => {
        const req = indexedDB.open(DB, 1);
        req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'uuid' });
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
    return dbPromise;
}
const tx = async (mode, fn) => {
    const db = await openDb();
    return new Promise((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const out = fn(t.objectStore(STORE));
        t.oncomplete = () => resolve(out?.result ?? out);
        t.onerror = () => reject(t.error);
    });
};

/** Estado reactivo compartido (AppSyncPill, AppOfflineBanner, SyncView) */
export const syncState = { pending: ref(0), online: ref(navigator.onLine), syncing: ref(false), lastSync: ref(null) };

const refreshCount = async () => (syncState.pending.value = await tx('readonly', (s) => s.count()));

/**
 * Guarda una acción para enviar. type: payment | no-payment | loan | client | expense
 * endpoint y payload son los mismos que usaría el repositorio con señal.
 */
export async function enqueue(type, endpoint, payload, files = []) {
    const item = { uuid: crypto.randomUUID(), type, endpoint, payload, files, createdAt: new Date().toISOString(), position: payload?.position ?? null, tries: 0 };
    await tx('readwrite', (s) => s.put(item));
    await refreshCount();
    if (syncState.online.value) flush();
    return item;
}

export const listQueue = () => tx('readonly', (s) => s.getAll());

/** Envía en orden de creación. Si un envío falla por red, se detiene y espera la próxima señal. */
export async function flush() {
    if (syncState.syncing.value || !navigator.onLine) return;
    syncState.syncing.value = true;
    try {
        const items = (await listQueue()).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        for (const item of items) {
            try {
                await http.post(item.endpoint, { ...item.payload, client_uuid: item.uuid, recorded_at: item.createdAt }, { headers: { 'Idempotency-Key': item.uuid } });
                await tx('readwrite', (s) => s.delete(item.uuid));
            } catch (error) {
                if (!error.response) break; // sin red: se reintenta luego
                // error de negocio (p. ej. crédito anulado): queda en la cola marcado para revisión
                await tx('readwrite', (s) => s.put({ ...item, tries: item.tries + 1, error: error.response.data?.message }));
            }
        }
        syncState.lastSync.value = new Date();
    } finally {
        syncState.syncing.value = false;
        await refreshCount();
    }
}

window.addEventListener('online', () => {
    syncState.online.value = true;
    flush();
});
window.addEventListener('offline', () => (syncState.online.value = false));
refreshCount();
