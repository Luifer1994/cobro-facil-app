<script setup>
// Tarjeta del sistema: bg-card, radius-xl, sin borde; la separación la hace el color de superficie.
// padding: md 16px en celular y 20px desde md (default) · lg 24px · sm 12px. tone: card | muted | primary | accent.
defineOptions({ inheritAttrs: false });
defineProps({
    title: { type: String, default: undefined },
    subtitle: { type: String, default: undefined },
    padding: { type: String, default: 'md' },
    tone: { type: String, default: 'card' },
});
const pads = { sm: '!p-3', md: '!p-4 md:!p-5', lg: '!p-5 md:!p-6', none: '!p-0' };
const tones = {
    card: '',
    muted: '!bg-muted !shadow-none',
    primary: '!bg-primary !text-primary-foreground',
    accent: '!bg-accent !text-accent-foreground !shadow-none',
};
</script>

<template>
    <Card v-bind="$attrs" :class="['min-w-0', tones[tone]]" :pt="{ body: { class: [pads[padding], 'gap-3'] }, caption: { class: 'gap-0.5' } }">
        <template v-if="title || $slots.actions" #title>
            <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                    <h2 class="truncate text-heading-sm">{{ title }}</h2>
                    <p v-if="subtitle" class="text-body-sm font-normal text-muted-foreground">{{ subtitle }}</p>
                </div>
                <slot name="actions" />
            </div>
        </template>
        <template #content><slot /></template>
        <template v-if="$slots.footer" #footer><slot name="footer" /></template>
    </Card>
</template>
