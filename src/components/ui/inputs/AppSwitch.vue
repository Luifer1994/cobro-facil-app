<script setup>
import { computed, useAttrs } from 'vue';

defineOptions({ inheritAttrs: false });
defineProps({ label: { type: String, default: undefined }, hideLabel: Boolean });
const attrs = useAttrs();
const inputId = computed(() => attrs.id ?? attrs.name);
</script>

<template>
    <label class="inline-flex cursor-pointer items-center gap-3">
        <ToggleSwitch v-bind="$attrs" :input-id="inputId" />
        <span v-if="label" :class="hideLabel ? 'sr-only' : 'text-label'">{{ label }}</span>
    </label>
</template>
