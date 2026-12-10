<script setup>
import { AppButton, AppEmpty } from '@/components/ui'
</script>

<template>
  <main class="not-found">
    <AppEmpty icon="pi pi-compass" title="Esta página no existe" description="Puede que el enlace esté mal escrito o que la página se haya movido.">
      <AppButton :to="{ name: 'dashboard' }" label="Ir al inicio" icon="pi pi-home" />
    </AppEmpty>
  </main>
</template>

<style scoped>
.not-found { display: grid; place-items: center; min-height: 100dvh; padding: 1.5rem; }
</style>
