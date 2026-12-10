<script setup>
defineProps({
    icon: { type: String, default: 'icon-[solar--inbox-linear]' },
    title: { type: String, required: true },
    description: { type: String, default: undefined },
});
</script>

<template>
    <div class="flex flex-col items-center gap-2.5 px-4 py-8 text-center">
        <span class="grid size-12 place-items-center rounded-full bg-muted">
            <span :class="[icon, 'size-7']" aria-hidden="true" />
        </span>
        <h2 class="text-heading-sm">{{ title }}</h2>
        <p v-if="description" class="max-w-xs text-body-sm text-muted-foreground">{{ description }}</p>
        <div v-if="$slots.default" class="mt-1 flex gap-2"><slot /></div>
    </div>
</template>
