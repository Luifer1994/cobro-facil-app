<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import AppBanner from '@/components/ui/feedback/AppBanner.vue';
import { bannerPresets } from '@/components/ui/feedback/feedbackPresets';

// Se muestra solo cuando el navegador pierde conexión. Va una vez en el layout.
const online = ref(navigator.onLine);
const update = () => (online.value = navigator.onLine);
onMounted(() => {
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
});
onBeforeUnmount(() => {
    window.removeEventListener('online', update);
    window.removeEventListener('offline', update);
});
</script>

<template>
    <Transition enter-from-class="-translate-y-2 opacity-0" leave-to-class="-translate-y-2 opacity-0" enter-active-class="transition" leave-active-class="transition">
        <AppBanner v-if="!online" v-bind="bannerPresets.offline" />
    </Transition>
</template>
