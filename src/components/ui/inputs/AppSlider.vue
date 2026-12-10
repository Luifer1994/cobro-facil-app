<script setup>
// Rango (radio de búsqueda, km) sobre PrimeVue Slider, con el valor visible al lado.
defineOptions({ inheritAttrs: false });
defineProps({
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: Number, default: 1 },
    unit: { type: String, default: '' },
    label: { type: String, required: true },
});
const model = defineModel({ type: Number, default: 0 });
</script>

<template>
    <div class="flex flex-col gap-3">
        <div class="flex items-center justify-between">
            <span class="text-label">{{ label }}</span>
            <output class="rounded-full bg-muted px-3 py-1 text-label tabular-nums">{{ model }}{{ unit ? ` ${unit}` : '' }}</output>
        </div>
        <Slider
            v-bind="$attrs"
            v-model="model"
            :min="min"
            :max="max"
            :step="step"
            :aria-label="label"
            :pt="{ root: { class: '!h-2 !rounded-full !bg-muted' }, range: { class: '!rounded-full !bg-primary' }, handle: { class: '!size-6 !-mt-2 !rounded-full !border-4 !border-accent !bg-card' } }"
        />
    </div>
</template>
