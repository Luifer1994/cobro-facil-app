<script setup>
import { phoneInternational } from '@/lib/format';
import { AppButtonIconCall, AppButtonIconWhatsApp } from '@/components/ui/buttons';

// Teléfono legible con su indicativo (+57 300 456 7890) con acciones opcionales de llamar y WhatsApp.
defineProps({
    value: { type: String, required: true },
    actions: Boolean,
});
</script>

<template>
    <span class="inline-flex items-center gap-2">
        <span class="text-body tabular-nums">{{ phoneInternational(value) }}</span>
        <template v-if="actions">
            <AppButtonIconCall :phone="value" size="sm" />
            <AppButtonIconWhatsApp :phone="value" size="sm" />
        </template>
    </span>
</template>
