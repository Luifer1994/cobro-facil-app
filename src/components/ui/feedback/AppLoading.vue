<script setup>
import AppSpinner from '@/components/ui/feedback/AppSpinner.vue';

// Estado de carga. variant: spinner | list | table | cards (esqueletos con la forma del contenido).
defineProps({ variant: { type: String, default: 'spinner' }, label: { type: String, default: 'Cargando' }, rows: { type: Number, default: 4 } });
</script>

<template>
    <div v-if="variant === 'spinner'" class="grid place-items-center gap-3 py-10" role="status" aria-live="polite">
        <AppSpinner />
        <span class="text-body-sm text-muted-foreground">{{ label }}…</span>
    </div>
    <div v-else-if="variant === 'cards'" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Cargando">
        <Skeleton v-for="n in rows" :key="n" height="9rem" border-radius="24px" />
    </div>
    <div v-else class="flex flex-col gap-3 rounded-xl bg-card p-4 shadow-card" role="status" aria-label="Cargando">
        <div v-for="n in rows" :key="n" class="flex items-center gap-3">
            <Skeleton shape="circle" size="2.5rem" />
            <div class="flex flex-1 flex-col gap-2">
                <Skeleton width="55%" height="0.9rem" />
                <Skeleton width="35%" height="0.75rem" />
            </div>
            <Skeleton v-if="variant === 'table'" width="5rem" height="1.6rem" border-radius="9999px" />
        </div>
    </div>
</template>
