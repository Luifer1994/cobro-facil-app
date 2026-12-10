<script setup>
defineOptions({ inheritAttrs: false });
defineProps({ label: { type: String, default: undefined } });
</script>

<template>
    <Divider v-bind="$attrs" align="center" :pt="{ root: { class: '!my-1 before:!border-border' } }">
        <span v-if="label" class="text-caption font-semibold text-muted-foreground">{{ label }}</span>
    </Divider>
</template>
