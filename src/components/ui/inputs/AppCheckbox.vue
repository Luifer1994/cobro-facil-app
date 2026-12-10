<script setup>
import Checkbox from 'primevue/checkbox'

defineOptions({ inheritAttrs: false })
defineProps({
  label: { type: String, default: '' },
  description: { type: String, default: '' },
})
</script>

<template>
  <label class="check">
    <Checkbox v-bind="$attrs" binary />
    <span v-if="label || description" class="check__text">
      <span v-if="label" class="check__label">{{ label }}</span>
      <span v-if="description" class="check__description">{{ description }}</span>
    </span>
  </label>
</template>

<style scoped>
.check { display: flex; align-items: flex-start; gap: 0.7rem; padding: 0.35rem 0; cursor: pointer; }
.check__text { display: grid; line-height: 1.35; padding-top: 0.05rem; }
.check__label { font-size: 0.92rem; }
.check__description { color: var(--muted); font-size: 0.8rem; }
</style>
