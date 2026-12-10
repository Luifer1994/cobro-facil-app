<script setup>
import AppBanner from '@/components/ui/feedback/AppBanner.vue';
import { bannerPresets } from '@/components/ui/feedback/feedbackPresets';

// Aviso de sistema por nombre: <AppBannerPreset name="location" />. Textos en feedbackPresets.js.
defineOptions({ inheritAttrs: false });
defineProps({ name: { type: String, required: true } });
</script>

<template>
    <AppBanner v-bind="{ ...bannerPresets[name], ...$attrs }"><template v-if="$slots.action" #action><slot name="action" /></template></AppBanner>
</template>
