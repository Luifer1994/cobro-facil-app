<script setup>
// Indicador de actividad sobre ProgressSpinner. size: sm 20px · md 32px.
defineOptions({ inheritAttrs: false });
defineProps({ size: { type: String, default: 'md' } });
</script>

<template>
    <ProgressSpinner
        v-bind="$attrs"
        stroke-width="6"
        :class="['!m-0', size === 'sm' ? '!size-5' : '!size-8']"
        :pt="{ circle: { class: '!stroke-foreground' } }"
        aria-label="Cargando"
    />
</template>
