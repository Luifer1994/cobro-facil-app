<script setup>
import AppButtonIcon from '@/components/ui/buttons/AppButtonIcon.vue';
import { iconButtonPresets } from '@/components/ui/buttons/buttonPresets';
import { icons } from '@/components/ui/icons';
import { useCopyText } from '@/components/ui/buttons/useCopyText';

// Copia `text` al portapapeles y confirma con un toast (código de referido, placa, dirección).
defineOptions({ inheritAttrs: false });
const props = defineProps({ text: { type: String, required: true }, successMessage: { type: String, default: 'Copiado' } });
const { copied, copy } = useCopyText(props);
</script>

<template>
    <AppButtonIcon v-bind="{ ...iconButtonPresets.copy, ...$attrs }" :icon="copied ? icons.check : iconButtonPresets.copy.icon" @click="copy" />
</template>
