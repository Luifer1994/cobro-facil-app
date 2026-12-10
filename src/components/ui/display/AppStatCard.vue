<script setup>
import AppTrendChip from '@/components/ui/display/AppTrendChip.vue';

// Cifra de resumen: etiqueta (body-sm, muted) + valor (display) + tendencia o ícono.
// tone: card | primary (la cifra protagonista de la fila)
defineProps({
    label: { type: String, required: true },
    value: { type: [String, Number], required: true },
    icon: { type: String, default: undefined },
    trend: { type: Number, default: undefined },
    trendText: { type: String, default: undefined },
    tone: { type: String, default: 'card' },
});
</script>

<template>
    <div :class="['flex min-w-0 flex-col gap-3 rounded-xl p-5 shadow-card', tone === 'primary' ? 'bg-primary text-primary-foreground' : 'bg-card']">
        <div class="flex items-center justify-between gap-2">
            <span :class="['truncate text-body-sm', tone === 'primary' ? 'opacity-75' : 'text-muted-foreground']">{{ label }}</span>
            <span v-if="icon" :class="['grid size-10 shrink-0 place-items-center rounded-full', tone === 'primary' ? 'bg-primary-foreground text-primary' : 'bg-muted']">
                <span :class="[icon, 'size-5']" aria-hidden="true" />
            </span>
        </div>
        <span class="font-display text-display-sm font-semibold tabular-nums whitespace-nowrap">{{ value }}</span>
        <AppTrendChip v-if="trend !== undefined" :value="trend" :text="trendText" class="self-start" />
        <slot />
    </div>
</template>
