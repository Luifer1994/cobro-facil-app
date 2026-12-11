<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppSyncButton } from '@/components/ui/cobro'
import { AppOfflineBanner, AppOnlineOnly } from '@/components/ui/feedback'
import { AppBottomDock, AppSideNav, AppTopbar } from '@/layout/nav'
import { useAppShell } from '@/layout/composables'
import { CollectionRouteSwitcher } from '@/modules/collectionRoutes/components'

const { groups, dockItems, moreMenu, moreOpen, workspace, user, userMenu, title, backTo, hideDock, home, syncButton, syncScreen, offlineBanner, needsConnection, fallback, graceExpired, graceText } = useAppShell()
</script>

<template>
  <div class="flex min-h-dvh bg-background text-foreground">
    <AppSideNav :groups="groups" :workspace="workspace" :home="home" />
    <div class="flex min-w-0 flex-1 flex-col">
      <AppTopbar :title="title" :back-to="backTo" :home="home" :user="user" :menu="userMenu">
        <template #context>
          <AppSyncButton v-if="syncButton" v-bind="syncButton" @sync="syncScreen" />
          <CollectionRouteSwitcher />
        </template>
      </AppTopbar>
      <main class="flex w-full flex-1 flex-col gap-4 px-3 pb-[calc(80px+max(10px,calc(var(--safe-bottom)-10px)))] pt-1 sm:px-4 md:gap-5 md:px-6 lg:pb-8">
        <AppOfflineBanner v-bind="offlineBanner" />
        <AppOnlineOnly v-if="graceExpired" title="Conéctate para seguir" :description="graceText" />
        <AppOnlineOnly v-else-if="needsConnection">
          <AppButton v-if="fallback" :label="fallback.label" :to="fallback.to" />
        </AppOnlineOnly>
        <RouterView v-else />
      </main>
    </div>
    <AppBottomDock v-if="!hideDock" v-model:more-open="moreOpen" :items="dockItems" :menu="moreMenu" />
  </div>
</template>
