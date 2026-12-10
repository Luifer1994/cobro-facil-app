<script setup>
import AppInputNumber from '@/components/ui/inputs/AppInputNumber.vue';
import { icons } from '@/components/ui/icons';

// Pesos colombianos: "$ 12.500" mientras escribe, sin decimales (en Colombia no se usan).
// v-model guarda el número entero (12500).
defineOptions({ inheritAttrs: false });
defineProps({ max: { type: Number, default: 99999999 } });
</script>

<template>
    <AppInputNumber v-bind="$attrs" prefix="$ " :decimals="0" :min="0" :max="max" :icon="$attrs.icon ?? icons.money" inputmode="numeric" />
</template>
