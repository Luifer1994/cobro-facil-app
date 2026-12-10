<script setup>
defineProps({
  to: { type: [String, Object], required: true },
  icon: { type: String, default: '' },
  title: { type: String, required: true },
  description: { type: String, default: '' },
})
</script>

<template>
  <RouterLink :to="to" class="tile">
    <span class="tile__icon"><i :class="icon" aria-hidden="true" /></span>
    <span class="tile__text">
      <span class="tile__title">{{ title }}</span>
      <span v-if="description" class="tile__description">{{ description }}</span>
    </span>
    <i class="pi pi-arrow-right tile__arrow" aria-hidden="true" />
  </RouterLink>
</template>

<style scoped>
.tile {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 1rem 1.1rem;
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  background: var(--surface);
  box-shadow: var(--shadow-md);
  transition: border-color 0.2s var(--ease), transform 0.2s var(--ease);
}
.tile:hover { border-color: color-mix(in srgb, var(--brand) 40%, var(--line)); transform: translateY(-1px); }
.tile__icon { display: grid; place-items: center; flex: none; width: 2.5rem; height: 2.5rem; border-radius: 12px; background: var(--brand-soft); color: var(--brand); }
.tile__text { display: grid; flex: 1; min-width: 0; }
.tile__title { font-weight: 600; }
.tile__description { color: var(--muted); font-size: 0.85rem; }
.tile__arrow { color: var(--subtle); transition: transform 0.2s var(--ease), color 0.2s var(--ease); }
.tile:hover .tile__arrow { color: var(--brand); transform: translateX(2px); }
</style>
