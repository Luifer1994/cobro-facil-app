<script setup>
import AppButtonIcon from '@/components/ui/buttons/AppButtonIcon.vue';
import { iconButtonPresets } from '@/components/ui/buttons/buttonPresets';

// Disco "Mostrar QR de pago": preset `qr` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
defineOptions({ inheritAttrs: false });
</script>

<template>
    <AppButtonIcon v-bind="{ ...iconButtonPresets.qr, ...$attrs }" />
</template>
