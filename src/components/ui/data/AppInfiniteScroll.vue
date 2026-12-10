<script setup>
import { useIntersectionObserver } from '@vueuse/core';
import { ref } from 'vue';
import { AppButton } from '@/components/ui/buttons';

// Scroll infinito (celular): IntersectionObserver + botón "Cargar más" de respaldo.
const props = defineProps({ hasMore: Boolean, loading: Boolean, showEnd: { type: Boolean, default: true } });
const emit = defineEmits(['load-more']);
const sentinel = ref(null);

useIntersectionObserver(sentinel, ([entry]) => {
    if (entry?.isIntersecting && props.hasMore && !props.loading) emit('load-more');
});
</script>

<template>
    <div ref="sentinel" class="flex justify-center py-4">
        <AppButton v-if="hasMore" variant="secondary" size="sm" label="Cargar más" :loading="loading" @click="emit('load-more')" />
        <p v-else-if="showEnd" class="text-caption text-muted-foreground">No hay más resultados</p>
    </div>
</template>
