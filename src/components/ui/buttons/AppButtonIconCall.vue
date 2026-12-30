<script setup>
import { computed } from 'vue';
import AppButtonIcon from '@/components/ui/buttons/AppButtonIcon.vue';
import { iconButtonPresets } from '@/components/ui/buttons/buttonPresets';
import { telHref } from '@/lib/format';

// Llamar: enlace tel: con el indicativo del país del negocio. `phone`: dígitos nacionales (3004567890).
defineOptions({ inheritAttrs: false });
const props = defineProps({ phone: { type: String, required: true } });
const href = computed(() => telHref(props.phone));
</script>

<template>
    <AppButtonIcon v-bind="{ ...iconButtonPresets.call, ...$attrs }" as="a" :href="href" />
</template>
