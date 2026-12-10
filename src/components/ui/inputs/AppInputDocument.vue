<script setup>
import { computed } from 'vue';
import AppInput from '@/components/ui/inputs/AppInput.vue';
import { icons } from '@/components/ui/icons';
import { documentNumber, normalizeDocument } from '@/lib/format';

// Número de documento con formato en vivo según `documentType`:
//  · CC: 1.083.456.789 · NIT: 900.123.456-7 (el guion separa el dígito de verificación)
//  · CE, PA o PPT: mayúsculas sin espacios.
// v-model guarda el valor limpio, como lo recibe el API ("1083456789", "900123456-7", "AB1234").
defineOptions({ inheritAttrs: false });
const props = defineProps({ documentType: { type: String, default: 'CC' } });
const model = defineModel({ type: String, default: '' });

// El teclado numérico de iOS no tiene guion: el NIT necesita el de texto para el dígito de verificación.
const numeric = computed(() => props.documentType === 'CC');
const placeholder = computed(() => ({ CC: '1.083.456.789', NIT: '900.123.456-7' })[props.documentType] ?? 'AB123456');
const display = computed({
    get: () => documentNumber(model.value, props.documentType),
    set: (value) => (model.value = normalizeDocument(value, props.documentType)),
});
</script>

<template>
    <AppInput
        v-bind="$attrs"
        v-model="display"
        :icon="icons.document"
        :inputmode="numeric ? 'numeric' : 'text'"
        :autocapitalize="numeric ? 'off' : 'characters'"
        :placeholder="placeholder"
        :maxlength="18"
    />
</template>
