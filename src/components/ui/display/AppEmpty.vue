<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  icon: { type: String, default: 'pi pi-inbox' },
  tone: { type: String, default: 'neutral' },
})
</script>

<template>
  <div class="empty" :class="`empty--${tone}`">
    <span class="empty__icon"><i :class="icon" aria-hidden="true" /></span>
    <h3>{{ title }}</h3>
    <p v-if="description">{{ description }}</p>
    <div v-if="$slots.default" class="empty__actions"><slot /></div>
  </div>
</template>

<style scoped>
.empty { display: grid; justify-items: center; gap: 0.45rem; padding: 3rem 1.5rem; text-align: center; }
.empty__icon { display: grid; place-items: center; width: 3.25rem; height: 3.25rem; margin-bottom: 0.4rem; border-radius: 16px; background: var(--surface-2); color: var(--muted); font-size: 1.25rem; }
.empty h3 { font-size: 1rem; }
.empty p { max-width: 24rem; color: var(--muted); font-size: 0.9rem; }
.empty__actions { margin-top: 0.75rem; }
.empty--danger .empty__icon { background: var(--danger-soft); color: var(--danger); }
.empty--brand .empty__icon { background: var(--brand-soft); color: var(--brand); }
</style>
