<script setup>
import AppEmpty from '@/components/ui/feedback/AppEmpty.vue';
import { icons } from '@/components/ui/icons';

// Pantalla para lo que no funciona sin señal (usuarios, reportes, aprobar…): en vez de cargar sin fin, dice qué pasa
// y qué sí se puede hacer. El slot lleva una acción (p. ej. volver a Cobrar).
defineProps({
    title: { type: String, default: 'Necesitas conexión' },
    description: { type: String, default: 'Esta parte trabaja con los datos del servidor. Cobrar, clientes, créditos y gastos siguen funcionando sin señal.' },
});
</script>

<template>
    <AppEmpty :icon="icons.offline" :title="title" :description="description">
        <slot />
    </AppEmpty>
</template>
