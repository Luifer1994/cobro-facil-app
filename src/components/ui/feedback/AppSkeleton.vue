<script setup>
defineOptions({ inheritAttrs: false });
</script>

<template>
    <Skeleton v-bind="$attrs" :pt="{ root: { class: '!bg-muted' } }" />
</template>
