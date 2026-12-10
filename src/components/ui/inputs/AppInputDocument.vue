<script setup>
import { computed } from 'vue';
import AppInput from '@/components/ui/inputs/AppInput.vue';
import AppInputNumber from '@/components/ui/inputs/AppInputNumber.vue';
import { icons } from '@/components/ui/icons';

// Número de documento. Cédula (CC): número con puntos en vivo (1.083.456.789), sin decimales.
// CE, pasaporte o PPT: texto en mayúsculas.
defineOptions({ inheritAttrs: false });
const props = defineProps({ documentType: { type: String, default: 'CC' } });
const model = defineModel({ type: [Number, String], default: null });
const numeric = computed(() => props.documentType === 'CC');
const text = computed({ get: () => (model.value ?? '').toString(), set: (v) => (model.value = v.toUpperCase().replace(/\s+/g, '')) });
</script>

<template>
    <AppInputNumber v-if="numeric" v-bind="$attrs" v-model="model" :icon="icons.document" :min="0" :max="9999999999" inputmode="numeric" />
    <AppInput v-else v-bind="$attrs" v-model="text" :icon="icons.document" :maxlength="15" autocapitalize="characters" />
</template>
