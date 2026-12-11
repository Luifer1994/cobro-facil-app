<script setup>
// Indicación sobre el mapa, como Voy Pa Esa, en una fila compacta: el giro que viene (ícono, distancia y frase) y al
// lado lo que falta hasta la casa del cliente (en metros, o en km desde 1 km). Al llegar (`arrived`: texto) se vuelve una píldora verde con ondas. Se toca para minimizarla a una
// píldora con el ícono y la distancia. Solo pinta: los giros los arma upcomingTurns (lib/map).
defineProps({
    current: { type: Object, default: null },
    later: { type: Array, default: () => [] },
    arrived: { type: String, default: '' },
    // Lo que falta hasta la casa del cliente: "338 m · 1 min" o "1,2 km · 4 min".
    remaining: { type: String, default: '' },
});
const collapsed = defineModel('collapsed', { type: Boolean, default: false });
</script>

<template>
    <div v-if="arrived" class="pointer-events-auto flex w-fit max-w-full items-center gap-2.5 rounded-full bg-success py-1.5 pl-1.5 pr-4 text-white shadow-pop" role="status" aria-live="polite">
        <span class="relative grid size-8 shrink-0 place-items-center rounded-full bg-white/20">
            <span class="cf-wave absolute inset-0 rounded-full bg-white/40" aria-hidden="true" />
            <span class="icon-[solar--map-point-wave-bold] relative size-5" aria-hidden="true" />
        </span>
        <b class="truncate text-body-sm">{{ arrived }}</b>
    </div>

    <!-- Una sola fila compacta: el giro que viene y, al lado, el siguiente. -->
    <button
        v-else-if="current"
        type="button"
        :class="['pointer-events-auto flex max-w-full items-center gap-2 bg-hero text-left text-hero-foreground shadow-pop transition-all', collapsed ? 'w-fit rounded-full px-3 py-1.5' : 'w-full max-w-md rounded-2xl py-1.5 pl-2 pr-1.5']"
        :aria-label="collapsed ? 'Ver la indicación completa' : 'Minimizar la indicación'"
        :aria-expanded="!collapsed"
        aria-live="polite"
        @click="collapsed = !collapsed"
    >
        <span :class="[current.icon, collapsed ? 'size-5' : 'size-7', 'shrink-0']" aria-hidden="true" />
        <span class="flex min-w-0 flex-1 flex-col leading-tight">
            <b :class="['font-display tabular-nums', collapsed ? 'text-body-sm' : 'text-[17px]']">{{ current.distance }}</b>
            <span v-if="!collapsed" class="truncate text-caption text-hero-muted">{{ current.text }}</span>
        </span>
        <span v-if="!collapsed && remaining" class="flex shrink-0 items-center gap-1.5 rounded-xl bg-white/10 px-2.5 py-1.5 text-caption font-semibold tabular-nums">
            <span class="icon-[solar--flag-linear] size-4 shrink-0" aria-hidden="true" />{{ remaining }}
        </span>
    </button>
</template>
