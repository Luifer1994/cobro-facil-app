<script setup>
import { computed } from 'vue';
import AppButtonIcon from '@/components/ui/buttons/AppButtonIcon.vue';
import { iconButtonPresets } from '@/components/ui/buttons/buttonPresets';
import { whatsappHref } from '@/lib/format';

// Abre WhatsApp con el indicativo del país del negocio y un mensaje opcional.
defineOptions({ inheritAttrs: false });
const props = defineProps({ phone: { type: String, required: true }, message: { type: String, default: '' } });
const href = computed(() => whatsappHref(props.phone, props.message));
</script>

<template>
    <AppButtonIcon v-bind="{ ...iconButtonPresets.whatsapp, ...$attrs }" as="a" :href="href" target="_blank" rel="noopener" />
</template>
