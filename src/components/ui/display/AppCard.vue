<script setup>
defineProps({
  flush: { type: Boolean, default: false },
})
</script>

<template>
  <section class="card" :class="{ 'card--flush': flush }">
    <header v-if="$slots.header" class="card__header"><slot name="header" /></header>
    <slot />
  </section>
</template>

<style scoped>
.card { border: 1px solid var(--line); border-radius: var(--r-lg); background: var(--surface); box-shadow: var(--shadow-md); padding: 1.35rem; }
.card--flush { padding: 0; overflow: hidden; }
.card__header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 0.9rem 1rem; border-bottom: 1px solid var(--line); }
.card:not(.card--flush) .card__header { margin: -1.35rem -1.35rem 1.2rem; }
</style>
