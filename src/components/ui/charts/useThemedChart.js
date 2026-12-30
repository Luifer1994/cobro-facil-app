import { ref, watch } from 'vue';
import { useTheme } from '@/composables/ui';
import { readChartTokens } from '@/components/ui/charts/chartTheme';

/**
 * Datos y opciones de una gráfica (Chart.js) con los colores del tema: se vuelven a armar si cambian los datos o el tema.
 * @param {() => Array} items
 * @param {(tokens: object) => { data: object, options: object }} build
 */
export function useThemedChart(items, build) {
    const { isDark } = useTheme();
    const data = ref({});
    const options = ref({});
    watch([items, isDark], () => {
        const chart = build(readChartTokens());
        data.value = chart.data;
        options.value = chart.options;
    }, { immediate: true, deep: true });
    return { data, options };
}
