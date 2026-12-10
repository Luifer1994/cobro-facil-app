<script setup>
import { computed, useAttrs } from 'vue';

defineOptions({ inheritAttrs: false });
defineProps({ label: { type: String, default: undefined }, invalid: Boolean });
const attrs = useAttrs();
const inputId = computed(() => attrs.id ?? attrs.name);
</script>

<template>
    <label class="inline-flex cursor-pointer items-start gap-3 text-body-sm">
        <Checkbox v-bind="$attrs" :input-id="inputId" :invalid="invalid" binary class="mt-px" />
        <span><slot>{{ label }}</slot></span>
    </label>
</template>
