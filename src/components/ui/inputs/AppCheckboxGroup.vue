<script setup>
import AppCheckbox from '@/components/ui/inputs/AppCheckbox.vue';

// Varias casillas sobre un arreglo (rutas de un usuario, frecuencias permitidas, permisos).
defineOptions({ inheritAttrs: false });
const props = defineProps({
    options: { type: Array, default: () => [] }, // [{ label, value }]
    name: { type: String, required: true },
    columns: { type: Number, default: 1 },
});
const model = defineModel({ type: Array, default: () => [] });
const toggle = (value, on) => (model.value = on ? [...model.value, value] : model.value.filter((v) => v !== value));
</script>

<template>
    <div v-bind="$attrs" :class="['grid gap-3', props.columns === 2 && 'sm:grid-cols-2']">
        <AppCheckbox
            v-for="o in options"
            :key="o.value"
            :name="`${props.name}-${o.value}`"
            :label="o.label"
            :model-value="model.includes(o.value)"
            @update:model-value="(on) => toggle(o.value, on)"
        />
    </div>
</template>
