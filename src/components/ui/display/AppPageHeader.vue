<script setup>
// Encabezado de página: eyebrow + título + descripción a la izquierda, acciones a la derecha.
defineProps({
    eyebrow: { type: String, default: undefined },
    title: { type: String, required: true },
    description: { type: String, default: undefined },
});
</script>

<template>
    <header class="flex flex-wrap items-end justify-between gap-4">
        <div class="min-w-0">
            <p v-if="eyebrow" class="text-caption font-semibold uppercase tracking-[0.08em] text-muted-foreground">{{ eyebrow }}</p>
            <h1 class="font-display text-display-sm font-bold text-balance">{{ title }}</h1>
            <p v-if="description" class="mt-1 text-body-sm text-muted-foreground">{{ description }}</p>
        </div>
        <div v-if="$slots.default" class="flex flex-wrap items-center gap-2"><slot /></div>
    </header>
</template>
