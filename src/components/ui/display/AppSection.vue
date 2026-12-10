<script setup>
// Bloque de página con título, descripción y acción a la derecha. No es tarjeta: agrupa tarjetas.
defineProps({
    title: { type: String, required: true },
    description: { type: String, default: undefined },
    as: { type: String, default: 'section' },
});
</script>

<template>
    <component :is="as" class="flex flex-col gap-4">
        <header class="flex items-end justify-between gap-3">
            <div class="min-w-0">
                <h2 class="text-heading-sm">{{ title }}</h2>
                <p v-if="description" class="text-body-sm text-muted-foreground">{{ description }}</p>
            </div>
            <slot name="actions" />
        </header>
        <slot />
    </component>
</template>
