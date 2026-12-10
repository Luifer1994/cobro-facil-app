<script setup>
import { AppLogo } from '@/components/ui/display'
import { AppLanguageSelect, AppThemeToggle } from '@/components/ui/navigation'
</script>

<template>
  <main class="grid min-h-dvh bg-background text-foreground lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
    <section class="relative flex min-h-70 flex-col justify-between gap-5 overflow-hidden bg-hero p-6 pt-[calc(1.5rem+env(safe-area-inset-top))] text-hero-foreground lg:sticky lg:top-0 lg:h-dvh lg:p-10" aria-label="Cobro Fácil">
      <span class="pointer-events-none absolute -right-24 -top-20 size-80 rounded-full border-[34px] border-accent opacity-[.12]" aria-hidden="true" />
      <div class="flex items-center justify-between gap-3">
        <AppLogo variant="white" />
        <div class="flex items-center gap-2"><AppLanguageSelect /><AppThemeToggle /></div>
      </div>
      <p class="max-w-xl font-display text-[clamp(30px,4vw,44px)] font-bold leading-[1.06] tracking-tight text-balance">
        Tu cartera al día, <span class="text-accent">cobro por cobro.</span>
      </p>
    </section>
    <section class="flex flex-col px-4 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-6 lg:justify-center lg:px-10 lg:py-10">
      <div class="mx-auto flex w-full max-w-[440px] flex-1 flex-col gap-6 lg:flex-none"><RouterView /></div>
    </section>
  </main>
</template>
