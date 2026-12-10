<script setup>
// Punto de estado con texto (en línea, conectado, ocupado…). pulse para "en vivo".
// tone: success | warning | danger | info | neutral | accent
defineProps({
    label: { type: String, required: true },
    tone: { type: String, default: 'success' },
    pulse: Boolean,
});
const tones = { success: 'bg-success', warning: 'bg-warning', danger: 'bg-danger', info: 'bg-info', neutral: 'bg-muted-foreground', accent: 'bg-accent' };
</script>

<template>
    <span class="inline-flex items-center gap-2 text-body-sm">
        <span class="relative flex size-2.5">
            <span v-if="pulse" :class="['absolute inline-flex size-full animate-ping rounded-full opacity-60 motion-reduce:hidden', tones[tone]]" />
            <span :class="['relative inline-flex size-2.5 rounded-full', tones[tone]]" />
        </span>
        <span>{{ label }}</span>
    </span>
</template>
