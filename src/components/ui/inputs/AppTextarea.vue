<script setup>
import AppInput from '@/components/ui/inputs/AppInput.vue';

// Texto largo (nota del no pago, nota de la liquidación, dirección detallada) con contador.
defineOptions({ inheritAttrs: false });
defineProps({ maxlength: { type: Number, default: 300 }, rows: { type: Number, default: 3 } });
</script>

<template>
    <AppInput v-bind="$attrs" type="textarea" :rows="rows" :maxlength="maxlength" show-count />
</template>
