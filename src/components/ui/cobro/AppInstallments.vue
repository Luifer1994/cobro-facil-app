<script setup>
import { computed } from 'vue';
import { dateKey, parseDate } from '@/lib/loan';

// Cuotas en cuadrícula: pagada, abono parcial (relleno), vencida y por pagar. La de hoy, o si no la próxima por pagar,
// resalta en dorado con su etiqueta ("Hoy" / "Próxima"). `selected`: el número de la cuota tocada (se ve oscura y en alto).
// Con `legend` explica los colores debajo.
const props = defineProps({
    cuotas: { type: Array, required: true },
    today: { type: String, default: () => dateKey(new Date()) },
    selected: { type: Number, default: null },
    legend: { type: Boolean, default: true },
});
defineEmits(['select']);
const label = (f) => parseDate(f).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }).replace('.', '');
const state = (q) => (q.pagado >= q.valor ? 'paid' : q.fecha < props.today ? 'late' : q.pagado ? 'partial' : 'pending');

// La que toca: la de hoy si falta pagarla; si no, la primera por pagar desde hoy.
const next = computed(() => {
    const open = props.cuotas.filter((q) => q.pagado < q.valor && q.fecha >= props.today);
    const first = open[0];
    return first ? { n: first.n, tag: first.fecha === props.today ? 'Hoy' : 'Próxima' } : null;
});

const tone = {
    paid: 'bg-primary-soft text-primary-soft-foreground',
    late: 'bg-warning-soft text-warning',
    partial: 'bg-muted text-foreground',
    pending: 'bg-muted text-muted-foreground',
};
const classes = (q) => {
    if (props.selected === q.n) return 'z-10 -translate-y-0.5 scale-[1.06] bg-foreground text-background shadow-pop';
    if (next.value?.n === q.n) return 'bg-accent-soft text-accent-soft-foreground ring-2 ring-inset ring-accent';
    return tone[state(q)];
};
const legendItems = [
    { key: 'paid', label: 'Pagada', class: 'bg-primary-soft' },
    { key: 'late', label: 'Vencida', class: 'bg-warning-soft ring-1 ring-inset ring-warning/40' },
    { key: 'next', label: 'Hoy / próxima', class: 'bg-accent-soft ring-2 ring-inset ring-accent' },
    { key: 'pending', label: 'Por pagar', class: 'bg-muted' },
];
</script>

<template>
    <div class="flex flex-col gap-3">
        <div class="grid grid-cols-[repeat(auto-fill,minmax(64px,1fr))] gap-x-1.5 gap-y-2.5 pt-2">
            <button
                v-for="q in cuotas"
                :key="q.n"
                type="button"
                :aria-pressed="selected === q.n"
                :class="[
                    'relative flex h-11 flex-col items-center justify-center rounded-xl text-[11px] leading-tight tabular-nums',
                    'transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-card active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                    classes(q),
                ]"
                :style="state(q) === 'partial' && selected !== q.n && next?.n !== q.n ? { background: `linear-gradient(to top, var(--primary-soft) ${(q.pagado / q.valor) * 100}%, var(--muted) 0)` } : undefined"
                :aria-label="`Cuota ${q.n}, ${label(q.fecha)}${next?.n === q.n ? `, ${next.tag.toLowerCase()}` : ''}`"
                @click="$emit('select', q)"
            >
                <span
                    v-if="next?.n === q.n"
                    class="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-accent px-1.5 py-px text-[9px] font-bold uppercase tracking-wide text-accent-foreground shadow-card"
                >
                    {{ next.tag }}
                </span>
                <b class="text-[13px]">{{ q.n }}</b>{{ label(q.fecha) }}
            </button>
        </div>
        <div v-if="legend" class="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span v-for="item in legendItems" :key="item.key" class="flex items-center gap-1.5"><i :class="['size-2.5 rounded-[3px]', item.class]" />{{ item.label }}</span>
        </div>
    </div>
</template>
