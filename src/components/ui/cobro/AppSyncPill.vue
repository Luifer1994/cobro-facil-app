<script setup>
// Estado de sincronización en la barra superior ("Sin señal · 3 por subir", "Al día"). Toca para ver la pantalla
// Sincronización. tone: ok | warning | danger. El texto lo arma useSyncStatus.
defineProps({
    label: { type: String, required: true },
    tone: { type: String, default: 'ok' },
    to: { type: [String, Object], default: () => ({ name: 'sync' }) },
    busy: Boolean,
});
const tones = {
    ok: ['bg-primary-soft text-primary-soft-foreground', 'bg-primary'],
    warning: ['bg-warning-soft text-warning', 'bg-warning'],
    danger: ['bg-danger-soft text-danger', 'bg-danger'],
};
</script>

<template>
    <RouterLink :to="to" :class="['inline-flex h-8.5 items-center gap-2 rounded-full px-3 text-xs font-bold whitespace-nowrap', tones[tone][0]]" :aria-label="`Sincronización: ${label}`">
        <span :class="['size-2 rounded-full', tones[tone][1], busy && 'animate-pulse']" />{{ label }}
    </RouterLink>
</template>
