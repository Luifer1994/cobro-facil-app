<script setup>
import { money } from '@/lib/format';

// Barras horizontales con nombre, valor y meta (recaudo por ruta). HTML puro, como en Blyfast: liviano y accesible.
// items: [{ id?, label, value, goal?, color? }] (color: '--route-gold' o '#hex'). La barra es value / goal (o / el mayor).
const props = defineProps({
    items: { type: Array, default: () => [] },
    format: { type: Function, default: money },
});
const top = () => Math.max(1, ...props.items.map((item) => Number(item.goal || item.value) || 0));
const width = (item) => `${Math.min(100, ((Number(item.value) || 0) / (Number(item.goal) || top())) * 100).toFixed(1)}%`;
const color = (value) => (value ? (value.startsWith('--') ? `var(${value})` : value) : 'var(--chart-1)');
</script>

<template>
    <ul class="flex flex-col gap-3.5" role="list">
        <li v-for="(item, index) in items" :key="item.id ?? item.label ?? index" class="flex min-w-0 flex-col gap-1.5">
            <div class="flex items-baseline justify-between gap-2 text-body-sm">
                <span class="flex min-w-0 items-center gap-2"><i class="size-2.5 shrink-0 rounded-full" :style="{ background: color(item.color) }" /><b class="truncate">{{ item.label }}</b></span>
                <span class="shrink-0 tabular-nums"><b>{{ format(item.value) }}</b><span v-if="item.goal" class="text-muted-foreground"> de {{ format(item.goal) }}</span></span>
            </div>
            <span class="block h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <span class="block h-full rounded-full transition-[width]" :style="{ width: width(item), background: color(item.color) }" />
            </span>
        </li>
    </ul>
</template>
