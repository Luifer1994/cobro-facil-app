<script setup>
import { AppOfflineBanner } from '@/components/ui/feedback'
import { AppBottomDock, AppSideNav, AppTopbar } from '@/layout/nav'
import { useAppShell } from '@/layout/composables'
import { CollectionRouteSwitcher } from '@/modules/collectionRoutes/components'

const { groups, dockItems, workspace, user, userMenu, title, backTo, hideDock, home } = useAppShell()
</script>

<template>
  <div class="flex min-h-dvh bg-background text-foreground">
    <AppSideNav :groups="groups" :workspace="workspace" :home="home" />
    <div class="flex min-w-0 flex-1 flex-col">
      <AppTopbar :title="title" :back-to="backTo" :home="home" :user="user" :menu="userMenu">
        <template #context><CollectionRouteSwitcher /></template>
      </AppTopbar>
      <main class="flex w-full flex-1 flex-col gap-4 px-3 pb-24 pt-1 sm:px-4 md:gap-5 md:px-6 lg:pb-8">
        <AppOfflineBanner />
        <RouterView />
      </main>
    </div>
    <AppBottomDock v-if="!hideDock" :items="dockItems" />
  </div>
</template>
