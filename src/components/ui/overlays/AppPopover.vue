<script setup>
import { ref } from 'vue';

// Contenido flotante anclado a un disparador. Slot #trigger recibe { toggle }.
defineOptions({ inheritAttrs: false });
const panel = ref(null);
const toggle = (event) => panel.value?.toggle(event);
defineExpose({ toggle, hide: () => panel.value?.hide() });
</script>

<template>
    <slot name="trigger" :toggle="toggle" />
    <Popover ref="panel" v-bind="$attrs" :pt="{ root: { class: '!rounded-lg !border-0 !shadow-pop' }, content: { class: '!p-4' } }">
        <slot />
    </Popover>
</template>
