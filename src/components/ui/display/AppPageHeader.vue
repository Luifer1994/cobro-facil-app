<script setup>
import { computed } from 'vue';
import { AppButtonAdd } from '@/components/ui/buttons';

// Encabezado de página: eyebrow + título + descripción a la izquierda y la acción principal SIEMPRE
// a la derecha, en la misma fila. `action` = { label, to, icon? }: en celular queda solo el ícono.
// El slot es para acciones extra (mismo lugar, después de `action`).
const props = defineProps({
    eyebrow: { type: String, default: undefined },
    title: { type: String, required: true },
    description: { type: String, default: undefined },
    action: { type: Object, default: null },
});
const actionProps = computed(() => {
    if (!props.action) return null;
    const { label, to, icon } = props.action;
    return icon ? { label, to, icon } : { label, to };
});
</script>

<template>
    <header class="flex flex-wrap items-start justify-between gap-3">
        <!-- Si las acciones no dejan espacio para leer el título (celular), bajan a la siguiente fila. -->
        <div class="min-w-0 grow basis-48">
            <p v-if="eyebrow" class="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{{ eyebrow }}</p>
            <h1 class="font-display text-xl font-bold text-balance md:text-2xl">{{ title }}</h1>
            <p v-if="description" class="mt-0.5 text-body-sm text-muted-foreground">{{ description }}</p>
        </div>
        <div v-if="action || $slots.default" class="flex shrink-0 items-center gap-2 pt-1">
            <slot />
            <AppButtonAdd v-if="actionProps" v-bind="actionProps" collapse />
        </div>
    </header>
</template>
