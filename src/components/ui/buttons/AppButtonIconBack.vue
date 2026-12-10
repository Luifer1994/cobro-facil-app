<script setup>
import { useRouter } from 'vue-router';
import AppButtonIcon from '@/components/ui/buttons/AppButtonIcon.vue';
import { iconButtonPresets } from '@/components/ui/buttons/buttonPresets';

// Disco "volver" (topbar y sobre el mapa con variant="floating"): a `to` o atrás en el historial.
defineOptions({ inheritAttrs: false });
const props = defineProps({ to: { type: [String, Object], default: undefined } });
const router = useRouter();
const back = () => (props.to ? router.push(typeof props.to === 'string' ? { name: props.to } : props.to) : router.back());
</script>

<template>
    <AppButtonIcon v-bind="{ ...iconButtonPresets.back, ...$attrs }" @click="back" />
</template>
