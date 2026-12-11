<script setup>
import { computed, useAttrs } from 'vue';

defineOptions({ inheritAttrs: false });
defineProps({ label: { type: String, default: undefined }, hideLabel: Boolean });
const attrs = useAttrs();
const inputId = computed(() => attrs.id ?? attrs.name);
// El id va solo en el control de adentro: en el contenedor quedaría repetido y la etiqueta no llevaría al control.
const rootAttrs = computed(() => {
    const { id, ...rest } = attrs;
    return rest;
});
</script>

<template>
    <label class="inline-flex cursor-pointer items-center gap-3">
        <ToggleSwitch v-bind="rootAttrs" :input-id="inputId" />
        <span v-if="label" :class="hideLabel ? 'sr-only' : 'text-label'">{{ label }}</span>
    </label>
</template>
