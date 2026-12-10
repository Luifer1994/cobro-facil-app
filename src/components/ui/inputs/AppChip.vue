<script setup>
// Pill seleccionable o de acción rápida (lugares guardados, etiquetas de calificación).
defineOptions({ inheritAttrs: false });
defineProps({ label: { type: String, required: true }, icon: { type: String, default: undefined }, selected: Boolean });
</script>

<template>
    <button
        v-bind="$attrs"
        type="button"
        :aria-pressed="selected"
        :class="[
            'inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 text-label leading-none transition',
            selected ? 'bg-foreground text-background' : 'bg-muted text-foreground hover:bg-primary-soft',
        ]"
    >
        <span v-if="icon" :class="[icon, 'size-[18px]']" aria-hidden="true" />
        {{ label }}
    </button>
</template>
