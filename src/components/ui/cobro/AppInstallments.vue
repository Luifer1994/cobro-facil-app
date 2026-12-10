<script setup>
import { dateKey, parseDate } from '@/lib/loan';

// Cuotas en cuadrícula: pagada, abono parcial (relleno), vencida, hoy (borde).
const props = defineProps({ cuotas: { type: Array, required: true }, today: { type: String, default: () => dateKey(new Date()) } });
defineEmits(['select']);
const label = (f) => parseDate(f).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }).replace('.', '');
const state = (q) => (q.pagado >= q.valor ? 'paid' : q.fecha < props.today ? 'late' : q.pagado ? 'partial' : 'pending');
const tone = { paid: 'bg-primary-soft text-primary-soft-foreground', late: 'bg-warning-soft text-warning', partial: 'bg-muted', pending: 'bg-muted text-muted-foreground' };
</script>

<template>
    <div class="grid grid-cols-[repeat(auto-fill,minmax(64px,1fr))] gap-1.5">
        <button
            v-for="q in cuotas"
            :key="q.n"
            type="button"
            :class="['flex h-11 flex-col items-center justify-center rounded-xl text-[11px] leading-tight tabular-nums', tone[state(q)], q.fecha === today && 'ring-2 ring-foreground ring-inset']"
            :style="state(q) === 'partial' ? { background: `linear-gradient(to top, var(--primary-soft) ${(q.pagado / q.valor) * 100}%, var(--muted) 0)` } : undefined"
            :aria-label="`Cuota ${q.n}, ${label(q.fecha)}`"
            @click="$emit('select', q)"
        >
            <b class="text-[13px]">{{ q.n }}</b>{{ label(q.fecha) }}
        </button>
    </div>
</template>
