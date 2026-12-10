<script setup>
import Skeleton from 'primevue/skeleton'

defineOptions({ inheritAttrs: false })
</script>

<template>
  <Skeleton v-bind="$attrs" class="app-skeleton" />
</template>

<style scoped>
.app-skeleton { background: var(--surface-3); }
</style>
