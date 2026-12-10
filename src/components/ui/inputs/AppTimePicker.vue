<script setup>
import AppDatePicker from '@/components/ui/inputs/AppDatePicker.vue';

// Hora (horario de ruta, recordatorios): AppDatePicker en modo solo hora, formato 12 h.
defineOptions({ inheritAttrs: false });
</script>

<template>
    <AppDatePicker v-bind="$attrs" time-only />
</template>
