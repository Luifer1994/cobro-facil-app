<script setup>
import Chart from 'primevue/chart';
import { baseOptions } from '@/components/ui/charts/chartTheme';
import { useThemedChart } from '@/components/ui/charts/useThemedChart';

// Barras redondeadas por día (recaudo diario). El último punto ("hoy, en curso") va en oro y los días que cumplieron
// `goal` en esmeralda; los que no, en menta. items: [{ label, value, goal?, current? }] · height en px.
const props = defineProps({
    items: { type: Array, default: () => [] },
    height: { type: Number, default: 220 },
    label: { type: String, default: 'Recaudo' },
});

const { data, options } = useThemedChart(() => props.items, (t) => ({
    data: {
        labels: props.items.map((item) => item.label),
        datasets: [
            {
                label: props.label,
                data: props.items.map((item) => item.value),
                backgroundColor: props.items.map((item) => (item.current ? t.series[1] : !item.goal || item.value >= item.goal ? t.series[0] : t.series[2])),
                hoverBackgroundColor: props.items.map((item) => (item.current ? t.series[1] : t.series[0])),
                borderRadius: 8,
                borderSkipped: false,
                maxBarThickness: 26,
            },
        ],
    },
    options: baseOptions(t),
}));
</script>

<template>
    <div :style="{ height: `${height}px` }" role="img" :aria-label="items.map((item) => `${item.label}: ${item.value}`).join(', ')">
        <Chart type="bar" :data="data" :options="options" class="size-full" />
    </div>
</template>
