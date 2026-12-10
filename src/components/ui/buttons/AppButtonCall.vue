<script setup>
import { computed } from 'vue';
import AppButton from '@/components/ui/buttons/AppButton.vue';
import { buttonPresets } from '@/components/ui/buttons/buttonPresets';
import { telHref } from '@/lib/format';

// Llamar: enlace tel: con indicativo +57. `phone` en 10 dígitos (3004567890).
defineOptions({ inheritAttrs: false });
const props = defineProps({ phone: { type: String, required: true } });
const href = computed(() => telHref(props.phone));
</script>

<template>
    <AppButton v-bind="{ ...buttonPresets.call, ...$attrs }" as="a" :href="href" />
</template>
