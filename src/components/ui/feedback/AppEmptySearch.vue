<script setup>
import { computed } from 'vue';
import AppEmpty from '@/components/ui/feedback/AppEmpty.vue';
import { emptyPresets } from '@/components/ui/feedback/feedbackPresets';
import { AppButton } from '@/components/ui/buttons';

// Sin resultados para una búsqueda. Muestra el término y ofrece limpiar.
const props = defineProps({ query: { type: String, default: '' } });
const emit = defineEmits(['clear']);
const title = computed(() => (props.query ? `Nada para “${props.query}”` : emptyPresets.search.title));
</script>

<template>
    <AppEmpty v-bind="emptyPresets.search" :title="title">
        <AppButton v-if="query" variant="outline" size="sm" label="Limpiar búsqueda" @click="emit('clear')" />
    </AppEmpty>
</template>
