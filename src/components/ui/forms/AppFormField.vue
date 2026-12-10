<script setup>
defineProps({
  label: { type: String, default: '' },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
  required: { type: Boolean, default: false },
  inline: { type: Boolean, default: false },
})
</script>

<template>
  <label class="field" :class="{ 'field--inline': inline, 'field--invalid': !!error }">
    <span v-if="label || hint" class="field__head">
      <span v-if="label" class="field__label">{{ label }}<span v-if="required" class="field__required" aria-hidden="true">*</span></span>
      <span v-if="hint && inline" class="field__hint">{{ hint }}</span>
    </span>
    <span class="field__control"><slot /></span>
    <small v-if="error" class="field__error"><i class="pi pi-exclamation-circle" aria-hidden="true" />{{ error }}</small>
    <small v-else-if="hint && !inline" class="field__hint">{{ hint }}</small>
  </label>
</template>

<style scoped>
.field { display: grid; gap: 0.4rem; }
.field__head { display: grid; gap: 0.1rem; }
.field__label { font-size: 0.86rem; font-weight: 600; }
.field__required { margin-left: 0.2rem; color: var(--danger); }
.field__control { display: block; }
.field__hint { color: var(--muted); font-size: 0.8rem; }
.field__error { display: flex; align-items: center; gap: 0.35rem; color: var(--danger); font-size: 0.8rem; }
.field--inline { grid-template-columns: 1fr auto; align-items: center; gap: 1rem; }
.field--inline .field__error { grid-column: 1 / -1; }
</style>
