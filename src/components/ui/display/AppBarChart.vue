<script setup>
import { computed } from 'vue';

// Barras redondeadas: la mayor es primary (barra activa), el resto chart-idle. Valores sobre cada barra.
// data: [{ label, value }]
const props = defineProps({ data: { type: Array, required: true }, height: { type: Number, default: 180 }, suffix: { type: String, default: '' } });
const max = computed(() => Math.max(...props.data.map((d) => d.value), 1));
</script>

<template>
    <div class="flex items-end gap-2" :style="{ height: `${height}px` }" role="img" :aria-label="data.map((d) => `${d.label}: ${d.value}`).join(', ')">
        <div v-for="item in data" :key="item.label" class="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
            <span class="text-caption font-semibold tabular-nums">{{ item.value }}</span>
            <span
                :class="['w-full max-w-10 rounded-t-md rounded-b-xs', item.value === max ? 'bg-chart-active' : 'bg-chart-idle']"
                :style="{ height: `calc(${(item.value / max) * 100}% - 44px)` }"
            />
            <span class="text-caption text-muted-foreground">{{ item.label }}{{ suffix }}</span>
        </div>
    </div>
</template>
