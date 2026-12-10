<script setup>
import { pct } from '@/lib/format';

// Tendencia: flecha + porcentaje + palabra. Nunca color solo.
defineProps({ value: { type: Number, required: true }, text: { type: String, default: 'vs. ayer' } });
</script>

<template>
    <span
        :class="[
            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-caption font-semibold',
            value >= 0 ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger',
        ]"
    >
        <span :class="[value >= 0 ? 'icon-[solar--arrow-right-up-linear]' : 'icon-[solar--arrow-right-down-linear]', 'size-4']" aria-hidden="true" />
        <span class="tabular-nums">{{ pct(value) }}</span>
        <span class="font-normal">{{ text }}</span>
    </span>
</template>
