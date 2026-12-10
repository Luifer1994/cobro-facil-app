<script setup>
import { AppButton, AppLogo } from '@/components/ui'

defineProps({
  workspace: { type: Object, required: true },
  crumbs: { type: Array, default: () => [] },
  canGoBack: { type: Boolean, default: false },
  themeIcon: { type: String, required: true },
  themeLabel: { type: String, required: true },
  loggingOut: { type: Boolean, default: false },
})
defineEmits(['back', 'theme', 'logout'])
</script>

<template>
  <header class="topbar">
    <div class="topbar__start">
      <AppButton v-if="canGoBack" icon="pi pi-arrow-left" text severity="secondary" aria-label="Volver" @click="$emit('back')" />
      <span class="topbar__brand"><AppLogo :name="workspace.name" :caption="workspace.kind" /></span>
      <ol class="topbar__crumbs" aria-label="Ruta">
        <li>{{ workspace.name }}</li>
        <li v-for="crumb in crumbs" :key="crumb">{{ crumb }}</li>
      </ol>
    </div>
    <div class="topbar__end">
      <AppButton :icon="themeIcon" text severity="secondary" :aria-label="themeLabel" @click="$emit('theme')" />
      <span class="topbar__logout">
        <AppButton icon="pi pi-sign-out" text severity="secondary" aria-label="Cerrar sesión" :loading="loggingOut" @click="$emit('logout')" />
      </span>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  min-height: calc(var(--topbar-h) + var(--safe-top));
  padding: var(--safe-top) 1rem 0;
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg) 82%, transparent);
  backdrop-filter: blur(14px);
}
.topbar__start, .topbar__end { display: flex; align-items: center; gap: 0.35rem; min-width: 0; }
.topbar__crumbs { display: none; margin: 0; padding: 0; list-style: none; color: var(--muted); font-size: 0.88rem; }
.topbar__crumbs li { display: inline; }
.topbar__crumbs li + li::before { content: '/'; margin: 0 0.5rem; color: var(--line-strong); }
.topbar__crumbs li:last-child { color: var(--ink); font-weight: 600; }
@media (min-width: 900px) {
  .topbar { padding-inline: 1.75rem; }
  .topbar__brand, .topbar__logout { display: none; }
  .topbar__crumbs { display: block; }
}
</style>
