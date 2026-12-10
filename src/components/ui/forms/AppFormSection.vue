<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
})
</script>

<template>
  <section class="section">
    <header class="section__head">
      <h2>{{ title }}</h2>
      <p v-if="description">{{ description }}</p>
      <slot name="aside" />
    </header>
    <div class="section__body">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.section {
  display: grid;
  gap: 1.25rem;
  padding: 1.35rem;
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  background: var(--surface);
  box-shadow: var(--shadow-md);
}
.section__head { display: grid; gap: 0.3rem; align-content: start; }
.section__head h2 { font-size: 1rem; }
.section__head p { color: var(--muted); font-size: 0.88rem; }
.section__body { display: grid; gap: 1rem; min-width: 0; }
@media (min-width: 900px) {
  .section { grid-template-columns: minmax(12rem, 17rem) 1fr; gap: 2rem; padding: 1.6rem; }
}
</style>
