<script setup>
import { computed } from 'vue';
import { number } from '@/lib/format';

// Número entero con separador de miles es-CO (12.500). unit opcional: "cuotas", "clientes", "visitas".
const props = defineProps({
    value: { type: Number, default: 0 },
    unit: { type: String, default: undefined },
    size: { type: String, default: 'md' },
});
const sizes = { sm: 'text-body-sm', md: 'text-body', lg: 'text-heading-md', display: 'font-display text-display-md font-semibold' };
const text = computed(() => number(props.value));
</script>

<template>
    <span :class="['tabular-nums whitespace-nowrap', sizes[size]]">
        {{ text }}<span v-if="unit" class="ms-1 text-[0.8em] text-muted-foreground">{{ unit }}</span>
    </span>
</template>
