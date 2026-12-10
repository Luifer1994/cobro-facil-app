<script setup>
import { computed } from 'vue';
import { AppSelect } from '@/components/ui/inputs';

// Orden del listado. options: [{ label, value: { field, order } }]. La primera es el default (más reciente).
const props = defineProps({ options: { type: Array, required: true } });
const sort = defineModel({ type: Object, default: undefined });
const key = (s) => (s ? `${s.field}:${s.order}` : '');
const selectOptions = computed(() => props.options.map((o) => ({ label: o.label, value: key(o.value) })));
const selected = computed({
    get: () => key(sort.value ?? props.options[0]?.value),
    set: (value) => (sort.value = props.options.find((o) => key(o.value) === value)?.value),
});
</script>

<template>
    <AppSelect v-model="selected" :options="selectOptions" size="sm" aria-label="Ordenar" />
</template>
