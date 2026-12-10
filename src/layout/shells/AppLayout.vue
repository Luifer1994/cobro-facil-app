<script setup>
import { AppBottomNav, AppSidebar, AppTopbar } from '@/layout/nav'
import { useAppShell } from '@/layout/composables'

const {
  items, workspace, user, crumbs, themeIcon, themeLabel,
  canGoBack, goBack, loggingOut, signOut, switchTheme,
} = useAppShell()
</script>

<template>
  <div class="shell">
    <AppSidebar class="shell__sidebar" :items="items" :workspace="workspace" :user="user" :logging-out="loggingOut" @logout="signOut" />
    <div class="shell__main">
      <AppTopbar
        :workspace="workspace"
        :crumbs="crumbs"
        :can-go-back="canGoBack"
        :theme-icon="themeIcon"
        :theme-label="themeLabel"
        :logging-out="loggingOut"
        @back="goBack"
        @theme="switchTheme"
        @logout="signOut"
      />
      <main class="shell__page">
        <RouterView v-slot="{ Component, route }">
          <Transition name="page" mode="out-in">
            <component :is="Component" :key="route.fullPath" />
          </Transition>
        </RouterView>
      </main>
    </div>
    <AppBottomNav :items="items" />
  </div>
</template>

<style scoped>
.shell { min-height: 100dvh; }
.shell__sidebar { display: none; }
.shell__main { min-width: 0; }
.shell__page {
  width: 100%;
  max-width: var(--page-max);
  margin: 0 auto;
  padding: 1.25rem 1rem calc(var(--bottom-nav-h) + var(--safe-bottom) + 1.5rem);
}
@media (min-width: 900px) {
  .shell { display: grid; grid-template-columns: var(--sidebar-w) 1fr; }
  .shell__sidebar { display: flex; }
  .shell__page { padding: 2rem 1.75rem 3rem; }
}
.page-enter-active, .page-leave-active { transition: opacity 0.18s var(--ease), transform 0.18s var(--ease); }
.page-enter-from { opacity: 0; transform: translateY(6px); }
.page-leave-to { opacity: 0; }
</style>
