<script setup>
// Indicador de actividad sobre ProgressSpinner. size: sm 24px · md 36px.
defineOptions({ inheritAttrs: false });
defineProps({ size: { type: String, default: 'md' } });
</script>

<template>
    <ProgressSpinner
        v-bind="$attrs"
        stroke-width="6"
        :class="['!m-0', size === 'sm' ? '!size-6' : '!size-9']"
        :pt="{ circle: { class: '!stroke-foreground' } }"
        aria-label="Cargando"
    />
</template>
