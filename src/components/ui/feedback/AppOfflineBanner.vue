<script setup>
import AppBanner from '@/components/ui/feedback/AppBanner.vue';
import { bannerPresets } from '@/components/ui/feedback/feedbackPresets';

// Aviso arriba cuando no hay conexión (`offline`) o la señal no alcanza (`weak`). Va una vez en el layout; el estado
// lo da useSyncStatus.
const props = defineProps({
    offline: Boolean,
    weak: Boolean,
});
</script>

<template>
    <Transition enter-from-class="-translate-y-2 opacity-0" leave-to-class="-translate-y-2 opacity-0" enter-active-class="transition" leave-active-class="transition">
        <AppBanner v-if="props.offline" v-bind="props.weak ? bannerPresets.weakSignal : bannerPresets.offline" />
    </Transition>
</template>
