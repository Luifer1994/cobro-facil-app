<script setup>
import { useSyncQueue } from '@/offline';

// Estado de sincronización en la barra superior del cobrador. Toca para ver la cola.
const { label, isOffline, pending } = useSyncQueue();
</script>

<template>
    <RouterLink :to="{ name: 'sync' }" :class="['inline-flex h-8.5 items-center gap-2 rounded-full px-3 text-xs font-bold whitespace-nowrap', isOffline || pending ? 'bg-warning-soft text-warning' : 'bg-primary-soft text-primary-soft-foreground']">
        <span :class="['size-2 rounded-full', isOffline || pending ? 'bg-warning' : 'bg-primary']" />{{ label }}
    </RouterLink>
</template>
