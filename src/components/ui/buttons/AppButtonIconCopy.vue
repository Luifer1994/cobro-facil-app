<script setup>
import { ref } from 'vue';
import AppButtonIcon from '@/components/ui/buttons/AppButtonIcon.vue';
import { iconButtonPresets } from '@/components/ui/buttons/buttonPresets';
import { icons } from '@/components/ui/icons';
import { useNotify } from '@/components/ui/global';

// Copia `text` al portapapeles y confirma con un toast (código de referido, placa, dirección).
defineOptions({ inheritAttrs: false });
const props = defineProps({ text: { type: String, required: true }, successMessage: { type: String, default: 'Copiado' } });
const notify = useNotify();
const copied = ref(false);
const copy = async () => {
    try {
        await navigator.clipboard.writeText(props.text);
        copied.value = true;
        notify.success(props.successMessage);
        setTimeout(() => (copied.value = false), 1500);
    } catch {
        notify.error('No pudimos copiar', 'Selecciona el texto y cópialo a mano.');
    }
};
</script>

<template>
    <AppButtonIcon v-bind="{ ...iconButtonPresets.copy, ...$attrs }" :icon="copied ? icons.check : iconButtonPresets.copy.icon" @click="copy" />
</template>
