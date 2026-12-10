<script setup>
import AppButton from '@/components/ui/buttons/AppButton.vue';
import { buttonPresets } from '@/components/ui/buttons/buttonPresets';

// "Cerrar sesión": preset `logout` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
defineOptions({ inheritAttrs: false });
</script>

<template>
    <AppButton v-bind="{ ...buttonPresets.logout, ...$attrs }">
        <template v-for="(_, name) in $slots" #[name]="slotData"><slot :name="name" v-bind="slotData ?? {}" /></template>
    </AppButton>
</template>
