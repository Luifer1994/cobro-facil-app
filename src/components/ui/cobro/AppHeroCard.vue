<script setup>
import { computed } from 'vue';
import { money } from '@/lib/format';

// La caja del día en bóveda esmeralda: cifra principal, meta con barra oro y desglose. Una por pantalla.
const props = defineProps({ label: String, value: { type: Number, required: true }, goal: Number, note: String, split: { type: Array, default: () => [] } });
const pct = computed(() => (props.goal ? Math.min(100, Math.round((props.value / props.goal) * 100)) : null));
// Cuatro cifras no caben en una fila del celular: van de a dos.
const columns = computed(() => ({ 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-2 sm:grid-cols-4' })[Math.min(props.split.length, 4)]);
</script>

<template>
    <section class="relative flex flex-col gap-3 overflow-hidden rounded-2xl bg-hero p-4 text-hero-foreground">
        <span class="pointer-events-none absolute -right-10 -top-10 size-45 rounded-full border-[22px] border-accent opacity-[.12]" aria-hidden="true" />
        <div class="flex flex-col gap-1.5">
            <span class="text-sm text-hero-muted">{{ label }}</span>
            <span class="font-display text-4xl font-bold leading-none tracking-tight tabular-nums">{{ money(value) }}</span>
            <span v-if="note || goal" class="text-sm text-hero-muted">{{ note ?? `de una meta de ${money(goal)}` }}</span>
        </div>
        <div v-if="pct !== null" class="h-2 overflow-hidden rounded-full bg-hero-line"><i class="block h-full rounded-full bg-accent" :style="{ width: pct + '%' }" /></div>
        <div v-if="split.length" :class="['grid gap-px overflow-hidden rounded-2xl bg-hero-line', columns]">
            <!-- En 360 px tres cifras de millones no caben a 15 px: la letra baja con el ancho de la pantalla. -->
            <div v-for="s in split" :key="s.label" class="flex min-w-0 flex-col gap-0.5 bg-hero px-2.5 py-3 sm:px-3.5"><span class="truncate text-xs text-hero-muted">{{ s.label }}</span><b class="font-display text-[clamp(12px,3.4vw,15px)] tabular-nums whitespace-nowrap">{{ money(s.value) }}</b></div>
        </div>
        <slot />
    </section>
</template>
