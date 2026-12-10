<script setup>
import { AppOfflineBanner } from '@/components/ui/feedback'
import { AppBottomDock, AppSideNav, AppTopbar } from '@/layout/nav'
import { useAppShell } from '@/layout/composables'

const { groups, dockItems, workspace, user, userMenu, title, backTo, hideDock, home } = useAppShell()
</script>

<template>
  <div class="flex min-h-dvh bg-background text-foreground">
    <AppSideNav :groups="groups" :workspace="workspace" :home="home" />
    <div class="flex min-w-0 flex-1 flex-col">
      <AppTopbar :title="title" :back-to="backTo" :home="home" :user="user" :menu="userMenu" />
      <main class="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-6 px-4 pb-28 pt-2 md:px-6 lg:px-8 lg:pb-10">
        <AppOfflineBanner />
        <RouterView />
      </main>
    </div>
    <AppBottomDock v-if="!hideDock" :items="dockItems" />
  </div>
</template>
