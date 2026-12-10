<script setup>
// Hoja inferior estática (contenido del MapLayout). En móvil lleva tirador; desde lg es un panel.
// `deep`: hoja del color del fondo, para que la tarjeta del siguiente cliente resalte.
defineProps({ deep: Boolean });
</script>

<template>
    <section :class="['min-h-full rounded-t-2xl px-5 pb-[calc(1.75rem+env(safe-area-inset-bottom))] pt-3 lg:rounded-2xl lg:pb-6 lg:pt-6', deep ? 'bg-background' : 'bg-card']">
        <div class="mx-auto mb-4 h-1.5 w-11 rounded-full bg-muted lg:hidden" aria-hidden="true" />
        <slot />
    </section>
</template>
