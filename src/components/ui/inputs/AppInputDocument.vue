<script setup>
import { computed } from 'vue';
import AppInput from '@/components/ui/inputs/AppInput.vue';
import { icons } from '@/components/ui/icons';
import { country as activeCountry, documentSpec } from '@/lib/country';
import { documentNumber, normalizeDocument } from '@/lib/format';

// Número de documento con formato en vivo, según el país del negocio (en Colombia, cédula 1.083.456.789).
//  · Sin `documentType`: el de una persona (cédula, DNI, CPF…).
//  · Con `documentType`: el de un negocio (NIT 900.123.456-7, RUC, RFC…); `country`, el país del que se registra.
// v-model guarda el valor limpio, como lo recibe el API ("1083456789", "900123456-7", "AB1234").
defineOptions({ inheritAttrs: false });
const props = defineProps({ documentType: { type: String, default: '' }, country: { type: Object, default: undefined } });
const model = defineModel({ type: String, default: '' });

const place = computed(() => props.country ?? activeCountry());
const spec = computed(() => documentSpec(props.documentType, place.value));
// El teclado numérico de iOS no tiene guion ni letras: donde el documento los lleva va el de texto.
const numeric = computed(() => spec.value.numeric);
const placeholder = computed(() => documentNumber(spec.value.example, props.documentType, place.value));
const display = computed({
    get: () => documentNumber(model.value, props.documentType, place.value),
    set: (value) => (model.value = normalizeDocument(value, props.documentType, place.value)),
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
        :maxlength="24"
    />
</template>
