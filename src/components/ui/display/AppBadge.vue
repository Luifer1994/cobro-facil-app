<script setup>
// Estado en pill. Nunca color solo: lleva palabra y punto o ícono.
// tone: neutral | success | warning | danger | info | accent | primary
defineOptions({ inheritAttrs: false });
defineProps({
    label: { type: String, required: true },
    tone: { type: String, default: 'neutral' },
    icon: { type: String, default: undefined },
    dot: Boolean,
});
const tones = {
    neutral: '!bg-muted !text-foreground',
    success: '!bg-success-soft !text-success',
    warning: '!bg-warning-soft !text-warning',
    danger: '!bg-danger-soft !text-danger',
    info: '!bg-info-soft !text-info',
    accent: '!bg-accent !text-accent-foreground',
    primary: '!bg-primary !text-primary-foreground',
};
</script>

<template>
    <Tag v-bind="$attrs" :class="['whitespace-nowrap', tones[tone]]">
        <slot name="icon">
            <span v-if="dot" class="size-1.5 rounded-full bg-current" aria-hidden="true" />
            <span v-else-if="icon" :class="[icon, 'size-4']" aria-hidden="true" />
        </slot>
        <span>{{ label }}</span>
    </Tag>
</template>
