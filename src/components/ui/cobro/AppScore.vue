<script setup>
// Puntaje del cliente según cómo paga: A (siempre a tiempo) · B · C · D (mora frecuente). Lo calcula el backend.
defineProps({ value: { type: String, default: 'B' }, size: { type: String, default: 'md' } });
const tones = { A: 'bg-success-soft text-success', B: 'bg-primary-soft text-primary-soft-foreground', C: 'bg-warning-soft text-warning', D: 'bg-danger-soft text-danger' };
</script>

<template>
    <span :class="['inline-grid place-items-center font-display font-bold', tones[value], size === 'lg' ? 'size-13 rounded-2xl text-2xl' : 'size-7.5 rounded-[10px] text-sm']" :aria-label="`Puntaje ${value}`">{{ value }}</span>
</template>
