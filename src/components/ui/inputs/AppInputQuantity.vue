<script setup>
import { AppButtonIcon } from '@/components/ui/buttons';
import { icons } from '@/components/ui/icons';

// Cantidad con − y + (pasajeros, bultos). Discos de AppButtonIcon; el valor en cifras tabulares.
defineOptions({ inheritAttrs: false });
const props = defineProps({
    min: { type: Number, default: 1 },
    max: { type: Number, default: 4 },
    unit: { type: String, default: '' }, // "pasajeros"
    label: { type: String, default: 'Cantidad' },
});
const model = defineModel({ type: Number, default: 1 });
const step = (d) => (model.value = Math.min(props.max, Math.max(props.min, (model.value ?? props.min) + d)));
</script>

<template>
    <div v-bind="$attrs" class="inline-flex h-10 items-center gap-1.5 rounded-full bg-muted p-1" role="group" :aria-label="label">
        <AppButtonIcon :icon="icons.minus" :label="`Menos ${unit}`.trim()" variant="card" :disabled="model <= min" :tooltip="false" @click="step(-1)" />
        <output class="min-w-10 text-center text-heading-sm tabular-nums" aria-live="polite">{{ model }}<span v-if="unit" class="ml-1 text-caption text-muted-foreground">{{ unit }}</span></output>
        <AppButtonIcon :icon="icons.plus" :label="`Más ${unit}`.trim()" variant="card" :disabled="model >= max" :tooltip="false" @click="step(1)" />
    </div>
</template>
