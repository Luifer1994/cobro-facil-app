<script setup>
import AppInput from '@/components/ui/inputs/AppInput.vue';
import { icons } from '@/components/ui/icons';

// Correo: teclado de correo, autocompletado y minúsculas.
defineOptions({ inheritAttrs: false });
const model = defineModel({ type: String, default: '' });
</script>

<template>
    <AppInput v-bind="$attrs" :model-value="model" type="email" :icon="icons.email" inputmode="email" autocomplete="email" autocapitalize="off" placeholder="tu@correo.co" @update:model-value="(v) => (model = (v ?? '').trim().toLowerCase())" />
</template>
