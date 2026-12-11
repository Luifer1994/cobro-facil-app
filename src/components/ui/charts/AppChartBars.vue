<script setup>
import { ref, watch } from 'vue';
import Chart from 'primevue/chart';
import { useTheme } from '@/composables/ui';
import { baseOptions, readChartTokens } from '@/components/ui/charts/chartTheme';

// Barras redondeadas por día (recaudo diario). El último punto ("hoy, en curso") va en oro y los días que cumplieron
// `goal` en esmeralda; los que no, en menta. items: [{ label, value, goal?, current? }] · height en px.
const props = defineProps({
    items: { type: Array, default: () => [] },
    height: { type: Number, default: 220 },
    label: { type: String, default: 'Recaudo' },
});

const { isDark } = useTheme();
const data = ref({});
const options = ref({});

function build() {
    const t = readChartTokens();
    data.value = {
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
    };
    options.value = baseOptions(t);
}

watch([() => props.items, isDark], build, { immediate: true, deep: true });
</script>

<template>
    <div :style="{ height: `${height}px` }" role="img" :aria-label="items.map((item) => `${item.label}: ${item.value}`).join(', ')">
        <Chart type="bar" :data="data" :options="options" class="size-full" />
    </div>
</template>
