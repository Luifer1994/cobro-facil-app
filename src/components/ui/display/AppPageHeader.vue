<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  eyebrow: { type: String, default: '' },
})
</script>

<template>
  <header class="page-header">
    <div class="page-header__text">
      <p v-if="eyebrow" class="page-header__eyebrow">{{ eyebrow }}</p>
      <h1>{{ title }}</h1>
      <p v-if="description" class="page-header__description">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="page-header__actions">
      <slot name="actions" />
    </div>
  </header>
</template>

<style scoped>
.page-header { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem; }
.page-header__text { display: grid; gap: 0.3rem; min-width: 0; }
.page-header__eyebrow { color: var(--brand); font-size: 0.8rem; font-weight: 600; letter-spacing: 0.02em; }
.page-header h1 { font-size: clamp(1.45rem, 1.2rem + 1vw, 1.85rem); letter-spacing: -0.035em; font-weight: 700; }
.page-header__description { max-width: 40rem; color: var(--muted); }
.page-header__actions { display: flex; gap: 0.6rem; }
</style>
