<script setup>
// Gráfico genérico (PrimeVue Chart · Chart.js) para los módulos, sin importar PrimeVue. Colores: readChartTokens().
// type: bar | line | doughnut | pie · data: { labels, datasets } · options.
import Chart from 'primevue/chart';

defineOptions({ inheritAttrs: false });
defineProps({
    type: { type: String, required: true },
    data: { type: Object, required: true },
    options: { type: Object, default: () => ({}) },
});
</script>

<template>
    <Chart :type="type" :data="data" :options="options" class="size-full" v-bind="$attrs" />
</template>
