<script setup>
import AppButton from '@/components/ui/buttons/AppButton.vue';

// Disco de ícono = AppButton con `icon-only`. Hereda colores y tamaños de buttonVariants.js.
// `label` es obligatorio: nombre accesible y tooltip. `dot` marca novedades con un punto rojo.
defineOptions({ inheritAttrs: false });
defineProps({
    icon: { type: String, required: true },
    label: { type: String, required: true },
    variant: { type: String, default: 'card' },
    size: { type: String, default: 'md' },
    dot: Boolean,
    tooltip: { type: Boolean, default: true },
});
</script>

<template>
    <span class="relative inline-flex shrink-0">
        <AppButton v-bind="$attrs" v-tooltip.bottom="tooltip ? label : undefined" :icon="icon" :label="label" :variant="variant" :size="size" icon-only>
            <template v-for="(_, name) in $slots" #[name]="slotData"><slot :name="name" v-bind="slotData ?? {}" /></template>
        </AppButton>
        <span v-if="dot" class="pointer-events-none absolute right-2.5 top-2.5 size-2.5 rounded-full border-2 border-card bg-danger" aria-hidden="true" />
    </span>
</template>
