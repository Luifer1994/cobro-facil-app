<script setup>
// Estado de sincronización en la barra superior ("Sin señal · 3 por subir", "Al día"). Toca para ver la pantalla
// Sincronización. En el celular es compacta (ícono + número) para no apretar el título. tone: ok | warning | danger.
// Los textos los arma useSyncStatus.
defineProps({
    label: { type: String, required: true },
    short: { type: String, default: '' },
    icon: { type: String, default: 'icon-[solar--cloud-check-linear]' },
    tone: { type: String, default: 'ok' },
    to: { type: [String, Object], default: () => ({ name: 'sync' }) },
    busy: Boolean,
});
const tones = {
    ok: 'bg-primary-soft text-primary-soft-foreground',
    warning: 'bg-warning-soft text-warning',
    danger: 'bg-danger-soft text-danger',
};
</script>

<template>
    <RouterLink
        :to="to"
        :title="label"
        :aria-label="`Sincronización: ${label}`"
        :class="['inline-flex h-8.5 min-w-8.5 shrink-0 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-bold whitespace-nowrap sm:px-3', tones[tone]]"
    >
        <span :class="[icon, 'size-4.5 shrink-0', busy && 'animate-pulse']" aria-hidden="true" />
        <span v-if="short" class="tabular-nums sm:hidden">{{ short }}</span>
        <span class="hidden sm:inline">{{ label }}</span>
    </RouterLink>
</template>
