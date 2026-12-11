<script setup>
import { useRouter } from 'vue-router';
import AppButtonIcon from '@/components/ui/buttons/AppButtonIcon.vue';
import { iconButtonPresets } from '@/components/ui/buttons/buttonPresets';

// Disco "volver" (topbar y sobre el mapa con variant="floating"): a `to` o atrás en el historial.
// `to`: una ruta ('/loans/123', p. ej. el ?from= de la pantalla), el nombre de una ('dashboard') o un objeto de ruta.
defineOptions({ inheritAttrs: false });
const props = defineProps({ to: { type: [String, Object], default: undefined } });
const router = useRouter();
const target = (to) => (typeof to === 'string' && !to.startsWith('/') ? { name: to } : to);
const back = () => (props.to ? router.push(target(props.to)) : router.back());
</script>

<template>
    <AppButtonIcon v-bind="{ ...iconButtonPresets.back, ...$attrs }" @click="back" />
</template>
