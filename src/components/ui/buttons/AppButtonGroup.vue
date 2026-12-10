<script setup>
// Botones de un formulario: apilados a lo ancho en celular, alineados a la derecha desde sm.
defineProps({ align: { type: String, default: 'end' } });
</script>

<template>
    <div :class="['flex flex-col-reverse gap-2 sm:flex-row sm:items-center', align === 'end' ? 'sm:justify-end' : 'sm:justify-between']">
        <slot />
    </div>
</template>
