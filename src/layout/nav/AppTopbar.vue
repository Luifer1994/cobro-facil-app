<script setup>
import { AppButtonIconBack } from '@/components/ui/buttons'
import { AppLogo } from '@/components/ui/display'
import { AppLanguageSelect, AppThemeToggle, AppUserMenu } from '@/components/ui/navigation'

defineProps({
  title: { type: String, default: '' },
  backTo: { type: [String, Object], default: null },
  home: { type: String, default: 'dashboard' },
  user: { type: Object, required: true },
  menu: { type: Array, default: () => [] },
})
</script>

<template>
  <header class="sticky top-0 z-20 flex h-19 items-center gap-2.5 bg-background/85 px-4 pt-[env(safe-area-inset-top)] backdrop-blur-md md:px-6 lg:px-8">
    <AppButtonIconBack v-if="backTo" :to="backTo" />
    <RouterLink v-else :to="{ name: home }" class="lg:hidden" aria-label="Cobro Fácil, inicio"><AppLogo size="sm" /></RouterLink>
    <h1 :class="['min-w-0 flex-1 truncate text-heading-md', backTo ? 'block' : 'hidden lg:block']">{{ title }}</h1>
    <div class="ml-auto flex shrink-0 items-center gap-2">
      <span class="hidden sm:inline-flex"><AppLanguageSelect /></span>
      <AppThemeToggle />
      <AppUserMenu v-if="user.name" :name="user.name" :items="menu" />
    </div>
  </header>
</template>
