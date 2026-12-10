<script setup>
import AppSkeleton from '@/components/ui/display/AppSkeleton.vue'

defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], default: '' },
  hint: { type: String, default: '' },
  icon: { type: String, default: '' },
  loading: { type: Boolean, default: false },
})
</script>

<template>
  <article class="stat">
    <header class="stat__head">
      <span class="stat__label">{{ label }}</span>
      <span v-if="icon" class="stat__icon"><i :class="icon" aria-hidden="true" /></span>
    </header>
    <AppSkeleton v-if="loading" width="4rem" height="2rem" border-radius="10px" />
    <strong v-else class="stat__value">{{ value }}</strong>
    <p v-if="hint" class="stat__hint">{{ hint }}</p>
  </article>
</template>

<style scoped>
.stat {
  display: grid;
  gap: 0.45rem;
  padding: 1.15rem 1.2rem;
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  background: var(--surface);
  box-shadow: var(--shadow-md);
}
.stat__head { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
.stat__label { color: var(--muted); font-size: 0.85rem; font-weight: 550; }
.stat__icon { display: grid; place-items: center; width: 2.1rem; height: 2.1rem; border-radius: 11px; background: var(--brand-soft); color: var(--brand); }
.stat__value { font-size: 1.9rem; font-weight: 700; letter-spacing: -0.035em; line-height: 1.1; font-variant-numeric: tabular-nums; }
.stat__hint { color: var(--subtle); font-size: 0.8rem; }
</style>
