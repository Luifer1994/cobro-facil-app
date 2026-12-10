<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppMark } from '@/components/ui/display'
</script>

<template>
  <main class="grid min-h-dvh place-items-center bg-background p-4 text-foreground">
    <div class="flex max-w-sm flex-col items-center gap-4 text-center">
      <AppMark class="h-11" />
      <p class="font-display text-display-md font-bold">404</p>
      <div class="flex flex-col gap-2">
        <h1 class="text-heading-lg">Esta página no existe</h1>
        <p class="text-body-sm text-muted-foreground">Puede que el enlace esté mal escrito o que la página se haya movido.</p>
      </div>
      <AppButton :to="{ name: 'dashboard' }" label="Ir al inicio" icon="icon-[solar--home-2-linear]" />
    </div>
  </main>
</template>
