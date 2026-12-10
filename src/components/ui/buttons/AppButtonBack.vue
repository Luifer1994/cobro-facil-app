<script setup>
import { useRouter } from 'vue-router';
import AppButton from '@/components/ui/buttons/AppButton.vue';
import { buttonPresets } from '@/components/ui/buttons/buttonPresets';

// "Volver" con texto: a la ruta `to` (nombre) o atrás en el historial.
defineOptions({ inheritAttrs: false });
const props = defineProps({ to: { type: [String, Object], default: undefined } });
const router = useRouter();
const back = () => (props.to ? router.push(typeof props.to === 'string' ? { name: props.to } : props.to) : router.back());
</script>

<template>
    <AppButton v-bind="{ ...buttonPresets.back, ...$attrs }" @click="back" />
</template>
