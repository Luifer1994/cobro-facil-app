<script setup>
defineEmits(['submit'])
</script>

<template>
  <form class="app-form" novalidate @submit.prevent="$emit('submit')">
    <slot />
    <footer v-if="$slots.actions" class="app-form__actions">
      <slot name="actions" />
    </footer>
  </form>
</template>

<style scoped>
.app-form { display: grid; gap: 1rem; }
.app-form__actions {
  position: sticky;
  bottom: calc(var(--bottom-nav-h) + var(--safe-bottom) + 0.75rem);
  z-index: 5;
  display: flex;
  justify-content: flex-end;
  gap: 0.6rem;
  padding: 0.75rem;
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  background: color-mix(in srgb, var(--surface) 88%, transparent);
  backdrop-filter: blur(14px);
  box-shadow: var(--shadow-md);
}
@media (min-width: 900px) {
  .app-form__actions { bottom: 1rem; }
}
</style>
