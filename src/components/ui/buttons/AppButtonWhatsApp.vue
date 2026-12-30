<script setup>
import { computed } from 'vue';
import AppButton from '@/components/ui/buttons/AppButton.vue';
import { buttonPresets } from '@/components/ui/buttons/buttonPresets';
import { whatsappHref } from '@/lib/format';

// Abre WhatsApp con el indicativo del país del negocio y un mensaje opcional. `country`: si el número es de otro país.
defineOptions({ inheritAttrs: false });
const props = defineProps({ phone: { type: String, required: true }, message: { type: String, default: '' }, country: { type: Object, default: undefined } });
const href = computed(() => whatsappHref(props.phone, props.message, props.country));
</script>

<template>
    <AppButton v-bind="{ ...buttonPresets.whatsapp, ...$attrs }" as="a" :href="href" target="_blank" rel="noopener" />
</template>
