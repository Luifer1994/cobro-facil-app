<script setup>
import AppEmpty from '@/components/ui/feedback/AppEmpty.vue';
import { emptyPresets } from '@/components/ui/feedback/feedbackPresets';

// Estado vacío por nombre: <AppEmptyPreset name="trips" />. El slot es la acción.
defineOptions({ inheritAttrs: false });
defineProps({ name: { type: String, required: true } });
</script>

<template>
    <AppEmpty v-bind="{ ...emptyPresets[name], ...$attrs }"><slot /></AppEmpty>
</template>
