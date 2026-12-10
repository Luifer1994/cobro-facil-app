<script setup>
import { AppButton } from '@/components/ui/buttons';

defineProps({
    title: { type: String, default: 'No pudimos cargar esto' },
    description: { type: String, default: 'Revisa tu conexión e inténtalo otra vez.' },
});
const emit = defineEmits(['retry']);
</script>

<template>
    <div class="flex flex-col items-center gap-3 rounded-xl bg-card px-6 py-10 text-center shadow-card" role="alert">
        <span class="grid size-16 place-items-center rounded-full bg-danger-soft text-danger">
            <span class="icon-[solar--danger-triangle-linear] size-7" aria-hidden="true" />
        </span>
        <h2 class="text-heading-sm">{{ title }}</h2>
        <p class="max-w-xs text-body-sm text-muted-foreground">{{ description }}</p>
        <AppButton variant="secondary" size="sm" label="Reintentar" icon="icon-[solar--restart-linear]" @click="emit('retry')" />
    </div>
</template>
