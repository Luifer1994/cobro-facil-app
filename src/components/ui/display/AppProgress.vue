<script setup>
defineOptions({ inheritAttrs: false });
defineProps({ value: { type: Number, default: 0 }, label: { type: String, default: undefined } });
</script>

<template>
    <ProgressBar
        v-bind="$attrs"
        :value="value"
        :show-value="false"
        :aria-label="label"
        :pt="{ root: { class: '!bg-field' }, value: { class: '!bg-primary !rounded-full' } }"
    />
</template>
