<script setup>
import { AppNavLink } from '@/components/ui'

defineProps({
  items: { type: Array, default: () => [] },
})
</script>

<template>
  <nav class="bottom-nav" aria-label="Principal">
    <AppNavLink v-for="item in items" :key="item.label" :to="item.to" :icon="item.icon" :label="item.label" variant="bottom" />
  </nav>
</template>

<style scoped>
.bottom-nav {
  position: fixed;
  inset: auto 0 0;
  z-index: 20;
  display: flex;
  gap: 0.25rem;
  min-height: calc(var(--bottom-nav-h) + var(--safe-bottom));
  padding: 0.35rem 0.75rem calc(0.35rem + var(--safe-bottom));
  border-top: 1px solid var(--line);
  background: color-mix(in srgb, var(--surface) 90%, transparent);
  backdrop-filter: blur(16px);
}
@media (min-width: 900px) {
  .bottom-nav { display: none; }
}
</style>
