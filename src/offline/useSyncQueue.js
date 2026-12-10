import { computed } from 'vue';
import { syncState, flush, listQueue } from '@/offline/syncQueue';

/** Lo que muestran AppSyncPill, AppOfflineBanner y la pantalla Sincronización. */
export function useSyncQueue() {
    const label = computed(() => {
        if (!syncState.online.value) return syncState.pending.value ? `Sin señal · ${syncState.pending.value} por subir` : 'Sin señal';
        if (syncState.syncing.value) return 'Subiendo…';
        return syncState.pending.value ? `${syncState.pending.value} por subir` : 'Sincronizado';
    });
    return { ...syncState, label, flush, listQueue, isOffline: computed(() => !syncState.online.value) };
}
