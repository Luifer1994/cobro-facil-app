<script setup>
import { computed, ref, watch } from 'vue';
import Chart from 'primevue/chart';
import { useTheme } from '@/composables/ui';
import { money } from '@/lib/format';
import { CHART_SERIES, readChartTokens, resolveColor, tooltip } from '@/components/ui/charts/chartTheme';

// Dona (Chart.js) con la cifra al centro y la leyenda con monto, cuántos y porcentaje (cartera por estado).
// items: [{ label, value, count?, color? }] (color: '--chart-1' o '#hex') · total: texto del centro · caption debajo.
const props = defineProps({
    items: { type: Array, default: () => [] },
    total: { type: String, default: '' },
    caption: { type: String, default: '' },
    size: { type: Number, default: 156 },
});

const { isDark } = useTheme();
const data = ref({});
const options = ref({});
const sum = computed(() => props.items.reduce((acc, item) => acc + (Number(item.value) || 0), 0));
const pct = (value) => (sum.value ? Math.round(((Number(value) || 0) / sum.value) * 100) : 0);
const cssColor = (item, index) => {
    const color = item.color ?? CHART_SERIES[index % CHART_SERIES.length];
    return color.startsWith('--') ? `var(${color})` : color;
};

function build() {
    const t = readChartTokens();
    data.value = {
        labels: props.items.map((item) => item.label),
        datasets: [{ data: props.items.map((item) => Number(item.value) || 0), backgroundColor: props.items.map((item, index) => resolveColor(item.color) ?? t.series[index % t.series.length]), borderWidth: 0, borderRadius: 6, spacing: 2, hoverOffset: 4 }],
    };
    options.value = { responsive: true, maintainAspectRatio: false, cutout: '76%', plugins: { legend: { display: false }, tooltip: tooltip(t, (ctx) => `${money(ctx.parsed)} · ${pct(ctx.parsed)} %`) } };
}

watch([() => props.items, isDark], build, { immediate: true, deep: true });
</script>

<template>
    <div class="flex flex-wrap items-center gap-5">
        <div class="relative shrink-0" :style="{ width: `${size}px`, height: `${size}px` }">
            <Chart type="doughnut" :data="data" :options="options" class="size-full" role="img" :aria-label="items.map((item) => `${item.label}: ${pct(item.value)} %`).join(', ')" />
            <div v-if="total || caption" class="pointer-events-none absolute inset-0 grid place-content-center text-center">
                <b class="font-display text-heading-sm tabular-nums">{{ total }}</b>
                <span class="text-caption text-muted-foreground">{{ caption }}</span>
            </div>
        </div>
        <!-- min-w-48: en una tarjeta angosta la leyenda baja debajo de la dona en vez de salirse. -->
        <ul class="flex min-w-48 flex-1 flex-col gap-2.5 text-body-sm">
            <li v-for="(item, index) in items" :key="item.label" class="flex min-w-0 items-center gap-2">
                <i class="size-2.5 shrink-0 rounded-[3px]" :style="{ background: cssColor(item, index) }" />
                <span class="truncate">{{ item.label }}</span>
                <span v-if="item.count !== undefined" class="shrink-0 text-muted-foreground">· {{ item.count }}</span>
                <span class="ml-auto flex shrink-0 items-baseline gap-2">
                    <b class="whitespace-nowrap tabular-nums">{{ money(item.value) }}</b>
                    <span class="w-9 text-right text-caption text-muted-foreground tabular-nums">{{ pct(item.value) }} %</span>
                </span>
            </li>
        </ul>
    </div>
</template>
