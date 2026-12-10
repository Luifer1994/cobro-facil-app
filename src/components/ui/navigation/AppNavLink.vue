<script setup>
defineProps({
  to: { type: [String, Object], required: true },
  icon: { type: String, default: '' },
  label: { type: String, required: true },
  variant: { type: String, default: 'sidebar' },
})
</script>

<template>
  <RouterLink :to="to" class="nav-link" :class="`nav-link--${variant}`" active-class="is-active">
    <i :class="icon" aria-hidden="true" />
    <span>{{ label }}</span>
  </RouterLink>
</template>

<style scoped>
.nav-link { display: flex; align-items: center; gap: 0.75rem; color: var(--muted); font-weight: 550; transition: background 0.15s var(--ease), color 0.15s var(--ease); }
.nav-link i { font-size: 1rem; }
.nav-link--sidebar { padding: 0.6rem 0.75rem; border-radius: var(--r-sm); font-size: 0.92rem; }
.nav-link--sidebar:hover { background: var(--surface-2); color: var(--ink); }
.nav-link--sidebar.is-active { background: var(--brand-soft); color: var(--brand); }
.nav-link--bottom { flex: 1; flex-direction: column; justify-content: center; gap: 0.2rem; padding: 0.4rem 0.25rem; border-radius: var(--r-sm); font-size: 0.7rem; }
.nav-link--bottom i { font-size: 1.15rem; }
.nav-link--bottom.is-active { color: var(--brand); }
</style>
