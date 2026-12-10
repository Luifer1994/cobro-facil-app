<script setup>
import AppButtonIcon from '@/components/ui/buttons/AppButtonIcon.vue';
import { iconButtonPresets } from '@/components/ui/buttons/buttonPresets';

// Disco "send": preset `send` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
defineOptions({ inheritAttrs: false });
</script>

<template>
    <AppButtonIcon v-bind="{ ...iconButtonPresets.send, ...$attrs }" />
</template>
