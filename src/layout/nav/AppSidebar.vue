<script setup>
import { AppAvatar, AppButton, AppLogo, AppNavLink } from '@/components/ui'

defineProps({
  items: { type: Array, default: () => [] },
  workspace: { type: Object, required: true },
  user: { type: Object, required: true },
  loggingOut: { type: Boolean, default: false },
})
defineEmits(['logout'])
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar__brand">
      <AppLogo :name="workspace.name" :caption="workspace.kind" />
    </div>
    <nav class="sidebar__nav" aria-label="Principal">
      <p class="sidebar__label">Menú</p>
      <AppNavLink v-for="item in items" :key="item.label" :to="item.to" :icon="item.icon" :label="item.label" />
    </nav>
    <footer class="sidebar__user">
      <AppAvatar :name="user.name" />
      <span class="sidebar__who">
        <span class="sidebar__name">{{ user.name }}</span>
        <span class="sidebar__email">{{ user.role || user.email }}</span>
      </span>
      <AppButton icon="pi pi-sign-out" text size="small" severity="secondary" aria-label="Cerrar sesión" :loading="loggingOut" @click="$emit('logout')" />
    </footer>
  </aside>
</template>

<style scoped>
.sidebar {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  height: 100dvh;
  padding: calc(1.1rem + var(--safe-top)) 0.85rem calc(0.9rem + var(--safe-bottom));
  border-right: 1px solid var(--line);
  background: var(--surface);
}
.sidebar__brand { padding: 0.25rem 0.4rem; }
.sidebar__nav { display: grid; gap: 0.15rem; align-content: start; flex: 1; }
.sidebar__label { padding: 0 0.75rem 0.35rem; color: var(--subtle); font-size: 0.72rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; }
.sidebar__user { display: flex; align-items: center; gap: 0.65rem; padding: 0.65rem; border: 1px solid var(--line); border-radius: var(--r-md); background: var(--surface-2); }
.sidebar__who { display: grid; flex: 1; min-width: 0; line-height: 1.25; }
.sidebar__name { font-size: 0.88rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sidebar__email { color: var(--muted); font-size: 0.75rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>
