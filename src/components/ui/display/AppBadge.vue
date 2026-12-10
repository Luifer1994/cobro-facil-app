<script setup>
import Tag from 'primevue/tag'

defineProps({
  value: { type: [String, Number], default: '' },
  severity: { type: String, default: 'secondary' },
  icon: { type: String, default: '' },
})
</script>

<template>
  <Tag class="app-badge" :value="String(value)" :severity="severity" :icon="icon || undefined" rounded />
</template>

<style scoped>
.app-badge { padding: 0.2rem 0.6rem; }
</style>
