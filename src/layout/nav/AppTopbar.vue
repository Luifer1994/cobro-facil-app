<script setup>
import { AppButtonIconBack } from '@/components/ui/buttons'
import { AppLogo } from '@/components/ui/display'
import { AppThemeToggle, AppUserMenu } from '@/components/ui/navigation'

defineProps({
  title: { type: String, default: '' },
  backTo: { type: [String, Object], default: null },
  home: { type: String, default: 'dashboard' },
  user: { type: Object, required: true },
  menu: { type: Array, default: () => [] },
})
</script>

<template>
  <!-- El notch va encima: el alto es 56 px (64 en escritorio) MÁS el área segura, no dentro de ella. -->
  <header class="sticky top-0 z-20 flex h-[calc(3.5rem+var(--safe-top))] items-center gap-2 bg-background/85 px-3 pt-[var(--safe-top)] backdrop-blur-md sm:px-4 md:px-6 lg:h-[calc(4rem+var(--safe-top))]">
    <AppButtonIconBack v-if="backTo" :to="backTo" />
    <RouterLink v-else :to="{ name: home }" class="lg:hidden" aria-label="Cobro Fácil, inicio"><AppLogo size="sm" /></RouterLink>
    <p :class="['min-w-0 flex-1 truncate text-heading-sm', backTo ? 'block' : 'hidden lg:block']">{{ title }}</p>
    <div class="ml-auto flex min-w-0 shrink-0 items-center gap-1 min-[400px]:gap-1.5 sm:gap-2">
      <slot name="context" />
      <!-- En el teléfono (< 640 px) el tema va en el menú del usuario: la barra no alcanza para todo. -->
      <AppThemeToggle class="max-sm:!hidden" />
      <AppUserMenu v-if="user.name" :name="user.name" :items="menu" />
    </div>
  </header>
</template>
