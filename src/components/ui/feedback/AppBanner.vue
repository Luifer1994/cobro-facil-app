<script setup>
// Aviso de ancho completo pegado arriba (sin conexión, ubicación, verificación).
// Base de AppOfflineBanner y de cualquier aviso de sistema. tone: info | success | warning | danger | accent
import { AppButtonIconClose } from '@/components/ui/buttons';

defineProps({
    title: { type: String, default: undefined },
    message: { type: String, required: true },
    tone: { type: String, default: 'info' },
    icon: { type: String, default: undefined },
    dismissible: Boolean,
});
const emit = defineEmits(['dismiss']);
const tones = {
    info: 'bg-info-soft text-info',
    success: 'bg-success-soft text-success',
    warning: 'bg-warning-soft text-warning',
    danger: 'bg-danger-soft text-danger',
    accent: 'bg-accent-soft text-accent-soft-foreground',
};
</script>

<template>
    <div role="status" :class="['flex items-center gap-3 rounded-lg px-4 py-3', tones[tone]]">
        <span v-if="icon" :class="[icon, 'size-5 shrink-0']" aria-hidden="true" />
        <p class="min-w-0 flex-1 text-body-sm text-foreground">
            <strong v-if="title" class="me-1 font-semibold">{{ title }}.</strong>{{ message }}
        </p>
        <slot name="action" />
        <AppButtonIconClose v-if="dismissible" size="sm" variant="ghost" label="Cerrar aviso" @click="emit('dismiss')" />
    </div>
</template>
